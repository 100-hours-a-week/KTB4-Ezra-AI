## Project

수업 내용을 정리한 마크다운 파일을 기반으로 RAG를 구축했습니다.

### Files

```text
.
├── app
│   ├── core
│   │   ├── database.py     # ChromaDB Client
│   │   ├── gemini.py       # Google GenAI Client
│   │   └── ollama.py       # Ollama Client
│   ├── domains
│   │   ├── answer
│   │   │   ├── router.py   # Router for `/answer` (RAG)
│   │   │   └── service.py  # Call GenAI/Ollama Client
│   │   └── search
│   │       ├── router.py   # Router for `/search` (Only retrieval)
│   │       └── service.py  # Call ChromaDB for retrieval
│   │
│   ├── main.py             # FastAPI core
│   └── router.py           # Router core
└── README.md

6 directories, 12 files
```

## Decisions

### ChromaDB

임베딩 벡터를 저장할 저장소를 고민했다. 평소 MVP 개발용 데이터베이스로 별도의 서버 없이 사용할 수 있는 SQLite를 자주 사용했고, 자연스럽게 임베딩 벡터 저장소로 SQLite를 사용할 방법을 찾아봤다. SQLite에 Vec1 확장을 설치하면 임베딩 벡터를 저장할 수 있다. 하지만 별도 확장을 설치하면 간단히 사용할 수 있다는 SQLite의 이점을 잃는다고 느꼈다.

ChromaDB는 임베딩 벡터를 저장하고 유사도 검색하는 목적에 맞게 만들어진 벡터 데이터베이스이다. 문서를 저장하고, 문서의 묶음인 컬렉션을 만들고, 유사도를 검색하는 직관적인 흐름을 갖고있다. 또한 SQLite와 마찬가지로 별도의 서버 없이 로컬 파일로 사용할 수 있다는 장점도 있다.

벡터 저장소로 ChromaDB를 선택했다. SQLite는 평소 자주 사용했기 때문에 익숙하고 가볍다는 장점이 있지만, 벡터 검색은 추가 설정이 필요하다는 부담이 있었고, ChromaDB는 임베딩을 저장하고 유사도를 검색을 위해 개발되어 쉽고 빠르게 사용할 수 있다는 점이 매력적으로 느껴졌다.

### Chunk size

https://github.com/100-hours-a-week/KTB4-Ezra-AI/blob/dc5be2e175aea1ad38120adb89a24a949f3e6af9/06/app/core/database.py#L35-L57

1. **파일을 통채로 임베딩하고 저장하기**

   가장 구현이 단순한 방법부터 시작해봤다. 하지만 임베딩 모델의 컨텍스트 길이보다 문서가 큰 경우가 많아 어쩔 수 없이 접근을 바꿔야 했다.

   문서 파일은 이미 작성자가 의도적이고 명시적으로 나누어둔 의미 단위이기 때문에 청크 경계에서 문맥이 잘리는 문제가 없다는 점을 장점이다.
   하지만 하나의 임베딩 벡터가 문서 전체의 의미를 표현하기 때문에 특정 문단 같은 세부 내용 검색에는 불리한 단점이 있다.

   도서관에서 책 제목만 보고 원하는 내용을 찾아보는 것과 같은 방법이라고 생각한다. 원하는 내용을 정확히 찾는 상황보다, 여러 책을 가져와서 천천히 읽으며 찾아보는 상황을 기대한다.

2. **`---` + 글자 수 기준으로 청킹하고 임베딩하기**

   `---` 만으로 청킹을 해도 임베딩 모델의 컨텍스트 길이를 맞출 수 없어 `---` 와 글자 수를 기준으로 청킹하고 임베딩했다. `---` 도 작성자가 내용을 구분하기 위해 넣어두는 선이기 때문에 의미가 보존되면서 덩어리의 크기를 자를 수 있는 타협점이라고 생각했다.
