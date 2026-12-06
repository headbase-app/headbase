import { UserDto } from "@headbase-app/cells";

export interface TestUserEntity extends UserDto {
	password: string;
	passwordHash: string;
}
