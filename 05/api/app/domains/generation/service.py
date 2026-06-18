import json
import os
from dataclasses import dataclass, field
from pathlib import Path
from threading import Lock
from typing import Any

import sentencepiece as spm
import torch
from fastapi import HTTPException, Request

from .minigpt import MiniGPT

REPO_ROOT = Path(__file__).resolve().parents[4]
DEFAULT_CONFIG_PATH = (
    REPO_ROOT / "model" / "save" / "14-minigpt-input-output-sft-config.json"
)


def _path_from_env(name: str, default: Path) -> Path:
    return Path(os.environ.get(name, str(default))).expanduser()


@dataclass(slots=True)
class GenerationService:
    model: MiniGPT
    tokenizer: spm.SentencePieceProcessor
    device: torch.device
    block_size: int
    eos_id: int
    bos_id: int
    model_name: str
    _lock: Lock = field(default_factory=Lock, init=False, repr=False)

    @classmethod
    def load_default(cls) -> "GenerationService":
        config_path = _path_from_env("MODEL_CONFIG_PATH", DEFAULT_CONFIG_PATH)
        config: dict[str, Any] = json.loads(config_path.read_text(encoding="utf-8"))

        model_path = _path_from_env(
            "MODEL_PATH",
            config_path.parent / str(config["checkpoint"]),
        )
        tokenizer_path = _path_from_env(
            "TOKENIZER_MODEL_PATH",
            config_path.parent / str(config["tokenizer_model"]),
        )

        device = cls._resolve_device(os.environ.get("MODEL_DEVICE"))
        tokenizer = cls._load_tokenizer(tokenizer_path, config)

        checkpoint = torch.load(model_path, map_location="cpu")
        model_config: dict[str, Any] = checkpoint["model_config"]
        model = MiniGPT(
            vocab_size=model_config["vocab_size"],
            block_size=model_config["block_size"],
            embed_dim=model_config["embed_dim"],
            num_heads=model_config["num_heads"],
            hidden_dim=model_config["hidden_dim"],
            num_layers=model_config["num_layers"],
        )
        model.load_state_dict(checkpoint["model_state_dict"])
        model.to(device)
        model.eval()

        return cls(
            model=model,
            tokenizer=tokenizer,
            device=device,
            block_size=model_config["block_size"],
            eos_id=tokenizer.eos_id(),
            bos_id=tokenizer.bos_id(),
            model_name=model_path.name,
        )

    @staticmethod
    def _resolve_device(value: str | None) -> torch.device:
        if value and value.lower() not in {"auto", ""}:
            return torch.device(value)
        if torch.cuda.is_available():
            return torch.device("cuda")
        return torch.device("cpu")

    @staticmethod
    def _load_tokenizer(
        tokenizer_path: Path,
        config: dict[str, Any],
    ) -> spm.SentencePieceProcessor:
        tokenizer = spm.SentencePieceProcessor(model_file=str(tokenizer_path))

        special_tokens = config["special_tokens"]
        expected_vocab_size = config["model_config"]["vocab_size"]
        assert (
            len(tokenizer) == expected_vocab_size
        ), "Tokenizer vocab size does not match model config"
        assert (
            tokenizer.bos_id() == special_tokens["BOS"]["id"]
        ), "Tokenizer BOS id does not match config"
        assert (
            tokenizer.eos_id() == special_tokens["EOS"]["id"]
        ), "Tokenizer EOS id does not match config"
        assert (
            tokenizer.pad_id() == special_tokens["PAD"]["id"]
        ), "Tokenizer PAD id does not match config"
        return tokenizer

    @torch.inference_mode()
    def generate(
        self,
        prompt: str,
        max_new_tokens: int = 160,
        temperature: float = 0.8,
        top_k: int | None = 50,
    ) -> str:
        with self._lock:
            prompt_ids: list[int] = [
                self.bos_id,
                *self.tokenizer.encode(prompt.strip() + "\n", out_type=int),
            ]
            generated: list[int] = list(prompt_ids)

            for _ in range(max_new_tokens):
                x = torch.tensor(
                    generated[-self.block_size :],
                    dtype=torch.long,
                    device=self.device,
                ).unsqueeze(0)
                logits = self.model(x)[0, -1, :] / max(temperature, 1e-6)

                if top_k is not None:
                    values, _ = torch.topk(logits, min(top_k, logits.size(-1)))
                    logits[logits < values[-1]] = -float("inf")

                probs = torch.softmax(logits, dim=-1)
                next_id = int(torch.multinomial(probs, 1).item())
                generated.append(next_id)
                if next_id == self.eos_id:
                    break

            answer_ids = generated[len(prompt_ids) :]
            if self.eos_id in answer_ids:
                answer_ids = answer_ids[: answer_ids.index(self.eos_id)]
            return self.tokenizer.decode(answer_ids).strip()


def get_generation_service(request: Request) -> GenerationService:
    service = getattr(request.app.state, "generation_service", None)
    if service is None:
        raise HTTPException(503, "Model is not loaded")
    return service
