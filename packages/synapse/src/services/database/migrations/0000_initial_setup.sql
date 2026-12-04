/**
  Function to delete rows with a created_at timestamp older than the given row
 */
create or replace function delete_older_rows()
	returns trigger as $$
begin
	execute format('DELETE FROM %I WHERE created_at < %L;', TG_table_NAME, NEW.created_at);
	return null;
end
$$ language 'plpgsql';

/**
	Server Settings Table
	-----------
	Used to store dynamic server settings that can't be set via env vars.
*/
create table if not exists settings (
	id uuid default uuid_generate_v4() not null,
	registration_enabled boolean not null,
	created_at timestamp with time zone default now() not null,
	constraint settings_pk primary key (id)
);
create or replace trigger delete_old_settings after insert on settings for each row execute procedure delete_older_rows();

/**
	Vaults Table
	-----------
	Used to store vaults.
*/
create table if not exists vaults (
	id uuid not null,
	display_name varchar(100) not null,
	protected_encryption_key varchar(500) not null,
	protected_data text,
	created_at timestamp with time zone default now() not null,
	updated_at timestamp with time zone default now() not null,
	deleted_at timestamp with time zone,
	constraint vaults_pk primary key (id)
);

/**
	Objects Table
	-----------
	Used to store vault objects.
*/
create table if not exists objects (
	vault_id uuid not null,
	spec text not null,
	type text not null,
	id uuid not null,
	version_id uuid not null,
	previous_version_id uuid,
	fields json not null,
	blob bytea,
	created_at timestamp with time zone not null,
	created_by varchar(100) not null,
	updated_at timestamp with time zone not null,
	updated_by varchar(100) not null,
	deleted_at timestamp with time zone,
	deleted_by varchar(100),
	constraint objects_pk primary key (version_id),
	constraint objects_vault foreign key (vault_id) references vaults(id) on delete cascade
);
