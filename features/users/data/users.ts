import type { User } from "../types/user.types"

export interface UserAccount extends User {
  password: string
}

export const users: UserAccount[] = [
  {
    id: "sudip-bhattarai",
    name: "Sudip Bhattarai",
    email: "sudip.bhattarai@gmail.com",
    password: "demo",
  },
  {
    id: "sarmila-bhattarai",
    name: "Sarmila Bhattarai",
    email: "sarmila.bhattarai@gmail.com",
    password: "demo",
  },
  {
    id: "sujan-bhattarai",
    name: "Sujan Bhattarai",
    email: "sujan.bhattarai@gmail.com",
    password: "demo",
  },
]
