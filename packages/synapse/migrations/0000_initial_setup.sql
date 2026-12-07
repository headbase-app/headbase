-- Initial migration to set up database, created manually.

/**
  Function to automatically manage updated_at timestamps
 */
create or replace function update_table_timestamps()
	returns trigger as $$
begin
	NEW.updated_at = now();
	return NEW;
end ;
$$ language 'plpgsql';

/**
  Function to delete rows with a created_at timestamp older than the given row
 */
create OR replace function delete_older_rows()
	returns trigger as $$
begin
	execute format('DELETE FROM %I WHERE created_at < %L;', TG_table_NAME, NEW.created_at);
	return null;
end
$$ language 'plpgsql';

/**
	User Role Enum
	----------
	Added to users to control access to resources and actions.
 */
create type user_roles as enum ('user', 'admin');

--> statement-breakpoint
/**
	Server Settings Table
	-----------
	Used to store dynamic server settings that can't be set via env vars.
*/
create table settings (
	"id" uuid default uuid_generate_v4() not null,
	"registration_enabled" boolean not null,
	"created_at" timestamp with time zone default now() not null,
	constraint settings_pk primary key (id)
);
create trigger delete_old_settings after insert on settings for each row execute procedure delete_older_rows();

--> statement-breakpoint
/**
	Users Table
	-----------
	Used to store user accounts.
*/
create table users (
	"id" uuid default uuid_generate_v4() not null,
	"email" varchar(100) not null,
	"display_name" varchar(50) not null,
	"password_hash" varchar(100) not null,
	"verified_at" timestamp with time zone,
	"first_verified_at" timestamp with time zone,
	"role" "user_roles" default 'user' not null,
	"created_at" timestamp with time zone default now() not null,
	"updated_at" timestamp with time zone default now() not null,
	constraint users_pk primary key (id),
	constraint email_unique unique (email)
);
create trigger update_user_timestamps before update on users for each row execute procedure update_table_timestamps();

--> statement-breakpoint
/**
	Sessions Table
	-----------
	Used to store user sessions.
*/
create table sessions (
	token varchar(64) not null,
	id uuid default uuid_generate_v4() not null,
	user_id uuid not null,
	expires_at timestamp with time zone not null,
	constraint sessions_pk primary key (token),
	constraint sessions_user foreign key (user_id) references users(id) on delete cascade
);

--> statement-breakpoint
/**
	Databases Table
	-----------
	Used to store databases.
*/
create table databases (
	"id" uuid not null,
	"name" varchar(100) not null,
	"protected_encryption_key" varchar(500) not null,
	"protected_data" text,
	"created_at" timestamp with time zone default now() not null,
	"updated_at" timestamp with time zone default now() not null,
	"deleted_at" timestamp with time zone,
	"owner_id" uuid not null,
	constraint databases_pk primary key (id),
	constraint database_name_unique unique (owner_id, name),
	constraint database_owner foreign key (owner_id) references users(id) on delete cascade
);
create trigger update_database_timestamps before update on databases for each row execute procedure update_table_timestamps();
