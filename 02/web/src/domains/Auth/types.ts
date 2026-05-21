export type AuthMode = "login" | "signup";

export type AuthFormValues = {
  nickname: string;
  email: string;
  password: string;
  confirmPassword: string;
};
