import {UserDto} from "../../users/users.js";

export interface AuthUserResponse {
  user: UserDto;
	sessionToken: string
}
