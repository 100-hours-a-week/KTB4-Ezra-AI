export type AuthMode = "login" | "signup";

export type AuthFormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};
