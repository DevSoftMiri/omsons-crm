--
-- PostgreSQL database dump
--

\restrict KoC0nnv15HaAqaiOhQ8Px1LCQsCb6zjPmG2CSQGa07xgRjpqQzhy5ghxoZb7rcx

-- Dumped from database version 17.11
-- Dumped by pg_dump version 18.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: auth; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA auth;


ALTER SCHEMA auth OWNER TO supabase_admin;

--
-- Name: extensions; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA extensions;


ALTER SCHEMA extensions OWNER TO postgres;

--
-- Name: graphql; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA graphql;


ALTER SCHEMA graphql OWNER TO supabase_admin;

--
-- Name: graphql_public; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA graphql_public;


ALTER SCHEMA graphql_public OWNER TO supabase_admin;

--
-- Name: pgbouncer; Type: SCHEMA; Schema: -; Owner: pgbouncer
--

CREATE SCHEMA pgbouncer;


ALTER SCHEMA pgbouncer OWNER TO pgbouncer;

--
-- Name: realtime; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA realtime;


ALTER SCHEMA realtime OWNER TO supabase_admin;

--
-- Name: storage; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA storage;


ALTER SCHEMA storage OWNER TO supabase_admin;

--
-- Name: vault; Type: SCHEMA; Schema: -; Owner: supabase_admin
--

CREATE SCHEMA vault;


ALTER SCHEMA vault OWNER TO supabase_admin;

--
-- Name: pg_stat_statements; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_stat_statements WITH SCHEMA extensions;


--
-- Name: EXTENSION pg_stat_statements; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pg_stat_statements IS 'track planning and execution statistics of all SQL statements executed';


--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: supabase_vault; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS supabase_vault WITH SCHEMA vault;


--
-- Name: EXTENSION supabase_vault; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION supabase_vault IS 'Supabase Vault Extension';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: aal_level; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.aal_level AS ENUM (
    'aal1',
    'aal2',
    'aal3'
);


ALTER TYPE auth.aal_level OWNER TO supabase_auth_admin;

--
-- Name: code_challenge_method; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.code_challenge_method AS ENUM (
    's256',
    'plain'
);


ALTER TYPE auth.code_challenge_method OWNER TO supabase_auth_admin;

--
-- Name: factor_status; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.factor_status AS ENUM (
    'unverified',
    'verified'
);


ALTER TYPE auth.factor_status OWNER TO supabase_auth_admin;

--
-- Name: factor_type; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.factor_type AS ENUM (
    'totp',
    'webauthn',
    'phone',
    'recovery_code'
);


ALTER TYPE auth.factor_type OWNER TO supabase_auth_admin;

--
-- Name: oauth_authorization_status; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.oauth_authorization_status AS ENUM (
    'pending',
    'approved',
    'denied',
    'expired'
);


ALTER TYPE auth.oauth_authorization_status OWNER TO supabase_auth_admin;

--
-- Name: oauth_client_type; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.oauth_client_type AS ENUM (
    'public',
    'confidential'
);


ALTER TYPE auth.oauth_client_type OWNER TO supabase_auth_admin;

--
-- Name: oauth_registration_type; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.oauth_registration_type AS ENUM (
    'dynamic',
    'manual'
);


ALTER TYPE auth.oauth_registration_type OWNER TO supabase_auth_admin;

--
-- Name: oauth_response_type; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.oauth_response_type AS ENUM (
    'code'
);


ALTER TYPE auth.oauth_response_type OWNER TO supabase_auth_admin;

--
-- Name: one_time_token_type; Type: TYPE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TYPE auth.one_time_token_type AS ENUM (
    'confirmation_token',
    'reauthentication_token',
    'recovery_token',
    'email_change_token_new',
    'email_change_token_current',
    'phone_change_token'
);


ALTER TYPE auth.one_time_token_type OWNER TO supabase_auth_admin;

--
-- Name: ActivityType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."ActivityType" AS ENUM (
    'CALL',
    'EMAIL',
    'MEETING',
    'NOTE',
    'VISIT',
    'TASK'
);


ALTER TYPE public."ActivityType" OWNER TO postgres;

--
-- Name: LeadStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."LeadStatus" AS ENUM (
    'NEW',
    'CONTACTED',
    'QUALIFIED',
    'PROPOSAL',
    'WON',
    'LOST'
);


ALTER TYPE public."LeadStatus" OWNER TO postgres;

--
-- Name: Priority; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."Priority" AS ENUM (
    'LOW',
    'MEDIUM',
    'HIGH',
    'URGENT'
);


ALTER TYPE public."Priority" OWNER TO postgres;

--
-- Name: SegmentObject; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."SegmentObject" AS ENUM (
    'COMPANY',
    'CONTACT',
    'DEAL'
);


ALTER TYPE public."SegmentObject" OWNER TO postgres;

--
-- Name: TaskStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."TaskStatus" AS ENUM (
    'TODO',
    'IN_PROGRESS',
    'WAITING',
    'COMPLETED'
);


ALTER TYPE public."TaskStatus" OWNER TO postgres;

--
-- Name: action; Type: TYPE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TYPE realtime.action AS ENUM (
    'INSERT',
    'UPDATE',
    'DELETE',
    'TRUNCATE',
    'ERROR'
);


ALTER TYPE realtime.action OWNER TO supabase_realtime_admin;

--
-- Name: equality_op; Type: TYPE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TYPE realtime.equality_op AS ENUM (
    'eq',
    'neq',
    'lt',
    'lte',
    'gt',
    'gte',
    'in',
    'like',
    'ilike',
    'is',
    'match',
    'imatch',
    'isdistinct'
);


ALTER TYPE realtime.equality_op OWNER TO supabase_realtime_admin;

--
-- Name: user_defined_filter; Type: TYPE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TYPE realtime.user_defined_filter AS (
	column_name text,
	op realtime.equality_op,
	value text,
	negate boolean
);


ALTER TYPE realtime.user_defined_filter OWNER TO supabase_realtime_admin;

--
-- Name: wal_column; Type: TYPE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TYPE realtime.wal_column AS (
	name text,
	type_name text,
	type_oid oid,
	value jsonb,
	is_pkey boolean,
	is_selectable boolean
);


ALTER TYPE realtime.wal_column OWNER TO supabase_realtime_admin;

--
-- Name: wal_rls; Type: TYPE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TYPE realtime.wal_rls AS (
	wal jsonb,
	is_rls_enabled boolean,
	subscription_ids uuid[],
	errors text[]
);


ALTER TYPE realtime.wal_rls OWNER TO supabase_realtime_admin;

--
-- Name: buckettype; Type: TYPE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TYPE storage.buckettype AS ENUM (
    'STANDARD',
    'ANALYTICS',
    'VECTOR'
);


ALTER TYPE storage.buckettype OWNER TO supabase_storage_admin;

--
-- Name: email(); Type: FUNCTION; Schema: auth; Owner: supabase_auth_admin
--

CREATE FUNCTION auth.email() RETURNS text
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.email', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email')
  )::text
$$;


ALTER FUNCTION auth.email() OWNER TO supabase_auth_admin;

--
-- Name: FUNCTION email(); Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON FUNCTION auth.email() IS 'Deprecated. Use auth.jwt() -> ''email'' instead.';


--
-- Name: jwt(); Type: FUNCTION; Schema: auth; Owner: supabase_auth_admin
--

CREATE FUNCTION auth.jwt() RETURNS jsonb
    LANGUAGE sql STABLE
    AS $$
  select 
    coalesce(
        nullif(current_setting('request.jwt.claim', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')
    )::jsonb
$$;


ALTER FUNCTION auth.jwt() OWNER TO supabase_auth_admin;

--
-- Name: role(); Type: FUNCTION; Schema: auth; Owner: supabase_auth_admin
--

CREATE FUNCTION auth.role() RETURNS text
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role')
  )::text
$$;


ALTER FUNCTION auth.role() OWNER TO supabase_auth_admin;

--
-- Name: FUNCTION role(); Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON FUNCTION auth.role() IS 'Deprecated. Use auth.jwt() -> ''role'' instead.';


--
-- Name: uid(); Type: FUNCTION; Schema: auth; Owner: supabase_auth_admin
--

CREATE FUNCTION auth.uid() RETURNS uuid
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;


ALTER FUNCTION auth.uid() OWNER TO supabase_auth_admin;

--
-- Name: FUNCTION uid(); Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON FUNCTION auth.uid() IS 'Deprecated. Use auth.jwt() -> ''sub'' instead.';


--
-- Name: grant_pg_cron_access(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.grant_pg_cron_access() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  IF EXISTS (
    SELECT
    FROM pg_event_trigger_ddl_commands() AS ev
    JOIN pg_extension AS ext
    ON ev.objid = ext.oid
    WHERE ext.extname = 'pg_cron'
  )
  THEN
    grant usage on schema cron to postgres with grant option;

    alter default privileges in schema cron grant all on tables to postgres with grant option;
    alter default privileges in schema cron grant all on functions to postgres with grant option;
    alter default privileges in schema cron grant all on sequences to postgres with grant option;

    alter default privileges for user supabase_admin in schema cron grant all
        on sequences to postgres with grant option;
    alter default privileges for user supabase_admin in schema cron grant all
        on tables to postgres with grant option;
    alter default privileges for user supabase_admin in schema cron grant all
        on functions to postgres with grant option;

    grant all privileges on all tables in schema cron to postgres with grant option;
    revoke all on table cron.job from postgres;
    grant select on table cron.job to postgres with grant option;
    revoke trigger on cron.job_run_details from postgres;
  END IF;
END;
$$;


ALTER FUNCTION extensions.grant_pg_cron_access() OWNER TO supabase_admin;

--
-- Name: FUNCTION grant_pg_cron_access(); Type: COMMENT; Schema: extensions; Owner: supabase_admin
--

COMMENT ON FUNCTION extensions.grant_pg_cron_access() IS 'Grants access to pg_cron';


--
-- Name: grant_pg_graphql_access(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.grant_pg_graphql_access() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $_$
begin
    if not exists (
        select 1
        from pg_catalog.pg_event_trigger_ddl_commands() ev
        join pg_catalog.pg_extension e on ev.objid = e.oid
        where e.extname = 'pg_graphql'
    ) then
        return;
    end if;

    drop function if exists graphql_public.graphql;
    create or replace function graphql_public.graphql(
        "operationName" text default null,
        query text default null,
        variables jsonb default null,
        extensions jsonb default null
    )
        returns jsonb
        language sql
    as $$
        select graphql.resolve(
            query := query,
            variables := coalesce(variables, '{}'),
            "operationName" := "operationName",
            extensions := extensions
        );
    $$;

    -- Attach the wrapper to the extension so DROP EXTENSION cascades to it,
    -- which in turn triggers set_graphql_placeholder to reinstall the "not enabled" stub.
    alter extension pg_graphql add function graphql_public.graphql(text, text, jsonb, jsonb);

    grant usage on schema graphql to postgres, anon, authenticated, service_role;
    grant execute on function graphql.resolve to postgres, anon, authenticated, service_role;
    grant usage on schema graphql to postgres with grant option;
    grant usage on schema graphql_public to postgres with grant option;
end;
$_$;


ALTER FUNCTION extensions.grant_pg_graphql_access() OWNER TO supabase_admin;

--
-- Name: FUNCTION grant_pg_graphql_access(); Type: COMMENT; Schema: extensions; Owner: supabase_admin
--

COMMENT ON FUNCTION extensions.grant_pg_graphql_access() IS 'Grants access to pg_graphql';


--
-- Name: grant_pg_net_access(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.grant_pg_net_access() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_event_trigger_ddl_commands() AS ev
    JOIN pg_extension AS ext
    ON ev.objid = ext.oid
    WHERE ext.extname = 'pg_net'
  )
  THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_roles
      WHERE rolname = 'supabase_functions_admin'
    )
    THEN
      CREATE USER supabase_functions_admin NOINHERIT CREATEROLE LOGIN NOREPLICATION;
    END IF;

    GRANT USAGE ON SCHEMA net TO supabase_functions_admin, postgres, anon, authenticated, service_role;

    IF EXISTS (
      SELECT FROM pg_extension
      WHERE extname = 'pg_net'
      -- all versions in use on existing projects as of 2025-02-20
      -- version 0.12.0 onwards don't need these applied
      AND extversion IN ('0.2', '0.6', '0.7', '0.7.1', '0.8.0', '0.10.0', '0.11.0')
    ) THEN
      ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;
      ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;

      ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;
      ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;

      REVOKE ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;
      REVOKE ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;

      GRANT EXECUTE ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;
      GRANT EXECUTE ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;
    END IF;
  END IF;
END;
$$;


ALTER FUNCTION extensions.grant_pg_net_access() OWNER TO supabase_admin;

--
-- Name: FUNCTION grant_pg_net_access(); Type: COMMENT; Schema: extensions; Owner: supabase_admin
--

COMMENT ON FUNCTION extensions.grant_pg_net_access() IS 'Grants access to pg_net';


--
-- Name: pgrst_ddl_watch(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.pgrst_ddl_watch() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
  cmd record;
  obj_schema text;
BEGIN
  FOR cmd IN SELECT * FROM pg_event_trigger_ddl_commands()
  LOOP
    -- triggers and rules have no schema of their own (schema_name is NULL),
    -- so use the schema of the table they belong to
    obj_schema := CASE
      WHEN cmd.object_type IN ('trigger', 'rule')
        THEN (pg_identify_object_as_address(cmd.classid, cmd.objid, cmd.objsubid)).object_names[1]
      ELSE cmd.schema_name
    END;

    IF cmd.command_tag IN (
      'CREATE SCHEMA', 'ALTER SCHEMA'
    , 'CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO', 'ALTER TABLE'
    , 'CREATE FOREIGN TABLE', 'ALTER FOREIGN TABLE'
    , 'CREATE VIEW', 'ALTER VIEW'
    , 'CREATE MATERIALIZED VIEW', 'ALTER MATERIALIZED VIEW'
    , 'CREATE FUNCTION', 'ALTER FUNCTION'
    , 'CREATE TRIGGER'
    , 'CREATE TYPE', 'ALTER TYPE'
    , 'CREATE RULE'
    , 'COMMENT'
    )
    -- don't notify in case of CREATE TEMP table or other objects created on pg_temp
    -- also exclude any objects inside Supabase schemas
    AND COALESCE(obj_schema, '') NOT IN ('pg_temp', 'auth', 'realtime', '_realtime', 'storage')
    THEN
      NOTIFY pgrst, 'reload schema';
    END IF;
  END LOOP;
END; $$;


ALTER FUNCTION extensions.pgrst_ddl_watch() OWNER TO supabase_admin;

--
-- Name: pgrst_drop_watch(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.pgrst_drop_watch() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $$
DECLARE
  obj record;
  obj_schema text;
BEGIN
  FOR obj IN SELECT * FROM pg_event_trigger_dropped_objects()
  LOOP
    -- triggers and rules have no schema of their own (schema_name is NULL),
    -- so use the schema of the table they belonged to
    obj_schema := CASE
      WHEN obj.object_type IN ('trigger', 'rule') THEN obj.address_names[1]
      ELSE obj.schema_name
    END;

    IF obj.object_type IN (
      'schema'
    , 'table'
    , 'foreign table'
    , 'view'
    , 'materialized view'
    , 'function'
    , 'trigger'
    , 'type'
    , 'rule'
    )
    AND obj.is_temporary IS false -- no pg_temp objects
    -- also exclude any objects inside Supabase schemas
    AND COALESCE(obj_schema, '') NOT IN ('pg_temp', 'auth', 'realtime', '_realtime', 'storage')
    THEN
      NOTIFY pgrst, 'reload schema';
    END IF;
  END LOOP;
END; $$;


ALTER FUNCTION extensions.pgrst_drop_watch() OWNER TO supabase_admin;

--
-- Name: set_graphql_placeholder(); Type: FUNCTION; Schema: extensions; Owner: supabase_admin
--

CREATE FUNCTION extensions.set_graphql_placeholder() RETURNS event_trigger
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $_$
    DECLARE
    graphql_is_dropped bool;
    BEGIN
    graphql_is_dropped = (
        SELECT ev.schema_name = 'graphql_public'
        FROM pg_event_trigger_dropped_objects() AS ev
        WHERE ev.schema_name = 'graphql_public'
    );

    IF graphql_is_dropped
    THEN
        create or replace function graphql_public.graphql(
            "operationName" text default null,
            query text default null,
            variables jsonb default null,
            extensions jsonb default null
        )
            returns jsonb
            language plpgsql
            set search_path to ''
        as $$
            DECLARE
                server_version float;
            BEGIN
                server_version = (SELECT (SPLIT_PART((select version()), ' ', 2))::float);

                IF server_version >= 14 THEN
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql extension is not enabled.'
                            )
                        )
                    );
                ELSE
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql is only available on projects running Postgres 14 onwards.'
                            )
                        )
                    );
                END IF;
            END;
        $$;
    END IF;

    END;
$_$;


ALTER FUNCTION extensions.set_graphql_placeholder() OWNER TO supabase_admin;

--
-- Name: FUNCTION set_graphql_placeholder(); Type: COMMENT; Schema: extensions; Owner: supabase_admin
--

COMMENT ON FUNCTION extensions.set_graphql_placeholder() IS 'Reintroduces placeholder function for graphql_public.graphql';


--
-- Name: graphql(text, text, jsonb, jsonb); Type: FUNCTION; Schema: graphql_public; Owner: supabase_admin
--

CREATE FUNCTION graphql_public.graphql("operationName" text DEFAULT NULL::text, query text DEFAULT NULL::text, variables jsonb DEFAULT NULL::jsonb, extensions jsonb DEFAULT NULL::jsonb) RETURNS jsonb
    LANGUAGE plpgsql
    AS $$
            DECLARE
                server_version float;
            BEGIN
                server_version = (SELECT (SPLIT_PART((select version()), ' ', 2))::float);

                IF server_version >= 14 THEN
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql extension is not enabled.'
                            )
                        )
                    );
                ELSE
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql is only available on projects running Postgres 14 onwards.'
                            )
                        )
                    );
                END IF;
            END;
        $$;


ALTER FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) OWNER TO supabase_admin;

--
-- Name: get_auth(text); Type: FUNCTION; Schema: pgbouncer; Owner: supabase_admin
--

CREATE FUNCTION pgbouncer.get_auth(p_usename text) RETURNS TABLE(username text, password text)
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $_$
  BEGIN
      RAISE DEBUG 'PgBouncer auth request: %', p_usename;

      RETURN QUERY
      SELECT
          rolname::text,
          CASE WHEN rolvaliduntil < now()
              THEN null
              ELSE rolpassword::text
          END
      FROM pg_authid
      WHERE rolname=$1 and rolcanlogin;
  END;
  $_$;


ALTER FUNCTION pgbouncer.get_auth(p_usename text) OWNER TO supabase_admin;

--
-- Name: apply_rls(jsonb, integer); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer DEFAULT (1024 * 1024)) RETURNS SETOF realtime.wal_rls
    LANGUAGE plpgsql
    AS $$
declare
    -- Regclass of the table e.g. public.notes
    entity_ regclass = (quote_ident(wal ->> 'schema') || '.' || quote_ident(wal ->> 'table'))::regclass;

    -- I, U, D, T: insert, update ...
    action realtime.action = (
        case wal ->> 'action'
            when 'I' then 'INSERT'
            when 'U' then 'UPDATE'
            when 'D' then 'DELETE'
            else 'ERROR'
        end
    );

    -- Is row level security enabled for the table
    is_rls_enabled bool = relrowsecurity from pg_class where oid = entity_;

    subscriptions realtime.subscription[] = array_agg(subs)
        from
            realtime.subscription subs
        where
            subs.entity = entity_
            -- Filter by action early - only get subscriptions interested in this action
            -- action_filter column can be: '*' (all), 'INSERT', 'UPDATE', or 'DELETE'
            and (subs.action_filter = '*' or subs.action_filter = action::text);

    -- Subscription vars
    working_role regrole;
    working_selected_columns text[];
    claimed_role regrole;
    claims jsonb;

    subscription_id uuid;
    subscription_has_access bool;
    visible_to_subscription_ids uuid[] = '{}';

    -- structured info for wal's columns
    columns realtime.wal_column[];
    -- previous identity values for update/delete
    old_columns realtime.wal_column[];

    -- the same values as wal2json sent them, which is what filters compare against
    raw_columns realtime.wal_column[] =
        array_agg((x->>'name', x->>'type', x->>'typeoid', x->'value', null, null)::realtime.wal_column)
        from jsonb_array_elements(wal -> 'columns') x;
    raw_old_columns realtime.wal_column[] =
        array_agg((x->>'name', x->>'type', x->>'typeoid', x->'value', null, null)::realtime.wal_column)
        from jsonb_array_elements(wal -> 'identity') x;

    error_record_exceeds_max_size boolean = octet_length(wal::text) > max_record_bytes;

    -- Primary jsonb output for record
    output jsonb;

    -- Loop record for iterating unique roles (outer loop)
    role_record record;
    -- Loop record for iterating unique selected_columns within a role (inner loop)
    cols_record record;
    -- Subscription ids visible at the role level (before fanning out by selected_columns)
    visible_role_sub_ids uuid[] = '{}';

begin
    perform set_config('role', null, true);

    columns =
        array_agg(
            (
                x->>'name',
                x->>'type',
                x->>'typeoid',
                realtime.cast(
                    (x->'value') #>> '{}',
                    coalesce(
                        (x->>'typeoid')::regtype, -- null when wal2json version <= 2.4
                        (x->>'type')::regtype
                    )
                ),
                (pks ->> 'name') is not null,
                true
            )::realtime.wal_column
        )
        from
            jsonb_array_elements(wal -> 'columns') x
            left join jsonb_array_elements(wal -> 'pk') pks
                on (x ->> 'name') = (pks ->> 'name');

    old_columns =
        array_agg(
            (
                x->>'name',
                x->>'type',
                x->>'typeoid',
                realtime.cast(
                    (x->'value') #>> '{}',
                    coalesce(
                        (x->>'typeoid')::regtype, -- null when wal2json version <= 2.4
                        (x->>'type')::regtype
                    )
                ),
                (pks ->> 'name') is not null,
                true
            )::realtime.wal_column
        )
        from
            jsonb_array_elements(wal -> 'identity') x
            left join jsonb_array_elements(wal -> 'pk') pks
                on (x ->> 'name') = (pks ->> 'name');

    for role_record in
        select claims_role
        from (select distinct claims_role from unnest(subscriptions)) t
        order by claims_role::text
    loop
        working_role := role_record.claims_role;

        -- Update `is_selectable` for columns and old_columns (once per role)
        columns =
            array_agg(
                (
                    c.name,
                    c.type_name,
                    c.type_oid,
                    c.value,
                    c.is_pkey,
                    pg_catalog.has_column_privilege(working_role, entity_, c.name, 'SELECT')
                )::realtime.wal_column
            )
            from
                unnest(columns) c;

        old_columns =
                array_agg(
                    (
                        c.name,
                        c.type_name,
                        c.type_oid,
                        c.value,
                        c.is_pkey,
                        pg_catalog.has_column_privilege(working_role, entity_, c.name, 'SELECT')
                    )::realtime.wal_column
                )
                from
                    unnest(old_columns) c;

        if action <> 'DELETE' and count(1) = 0 from unnest(columns) c where c.is_pkey then
            -- Fan out 400 error per distinct selected_columns for this role
            for cols_record in
                select selected_columns
                from (select distinct selected_columns from unnest(subscriptions) s where s.claims_role = working_role) t
                order by coalesce(array_to_string(selected_columns, ','), '')
            loop
                working_selected_columns := cols_record.selected_columns;
                return next (
                    jsonb_build_object(
                        'schema', wal ->> 'schema',
                        'table', wal ->> 'table',
                        'type', action
                    ),
                    is_rls_enabled,
                    (select array_agg(s.subscription_id) from unnest(subscriptions) as s where s.claims_role = working_role and (s.selected_columns is not distinct from working_selected_columns)),
                    array['Error 400: Bad Request, no primary key']
                )::realtime.wal_rls;
            end loop;

        -- The claims role does not have SELECT permission to the primary key of entity
        elsif action <> 'DELETE' and sum(c.is_selectable::int) <> count(1) from unnest(columns) c where c.is_pkey then
            -- Fan out 401 error per distinct selected_columns for this role
            for cols_record in
                select selected_columns
                from (select distinct selected_columns from unnest(subscriptions) s where s.claims_role = working_role) t
                order by coalesce(array_to_string(selected_columns, ','), '')
            loop
                working_selected_columns := cols_record.selected_columns;
                return next (
                    jsonb_build_object(
                        'schema', wal ->> 'schema',
                        'table', wal ->> 'table',
                        'type', action
                    ),
                    is_rls_enabled,
                    (select array_agg(s.subscription_id) from unnest(subscriptions) as s where s.claims_role = working_role and (s.selected_columns is not distinct from working_selected_columns)),
                    array['Error 401: Unauthorized']
                )::realtime.wal_rls;
            end loop;

        else
            -- Create the prepared statement (once per role)
            if is_rls_enabled and action <> 'DELETE' then
                if (select 1 from pg_prepared_statements where name = 'walrus_rls_stmt' limit 1) > 0 then
                    deallocate walrus_rls_stmt;
                end if;
                execute realtime.build_prepared_statement_sql('walrus_rls_stmt', entity_, columns);
            end if;

            -- Collect all visible subscription IDs for this role (filter check + RLS check)
            visible_role_sub_ids = '{}';

            for subscription_id, claims in (
                    select
                        subs.subscription_id,
                        subs.claims
                    from
                        unnest(subscriptions) subs
                    where
                        subs.entity = entity_
                        and subs.claims_role = working_role
                        and (
                            realtime.is_visible_through_filters(raw_columns, subs.filters)
                            or (
                              action = 'DELETE'
                              and realtime.is_visible_through_filters(raw_old_columns, subs.filters)
                            )
                        )
            ) loop

                if not is_rls_enabled or action = 'DELETE' then
                    visible_role_sub_ids = visible_role_sub_ids || subscription_id;
                else
                    -- Check if RLS allows the role to see the record
                    perform
                        -- Trim leading and trailing quotes from working_role because set_config
                        -- doesn't recognize the role as valid if they are included
                        set_config('role', trim(both '"' from working_role::text), true),
                        set_config('request.jwt.claims', claims::text, true);

                    execute 'execute walrus_rls_stmt' into subscription_has_access;

                    -- Reset the role on every FOR..LOOP batch execution.
                    -- The first batch of 10 rows is pre-fetched using the current connection role (PG internal behaviour)
                    -- then we have to reset it again otherwise it would use the role defined in the `set_config` above
                    -- to fetch the remaining rows when rows>10, which could be a user-defined role that lacks execution grants.
                    -- The flow is:
                    --   1. run batch with conn role
                    --   2. set_config working_role
                    --   3. execute walrus
                    --   4. reset role (revert)
                    --   5. repeat
                    perform set_config('role', null, true);

                    if subscription_has_access then
                        visible_role_sub_ids = visible_role_sub_ids || subscription_id;
                    end if;
                end if;
            end loop;

            perform set_config('role', null, true);

            -- Inner loop: per distinct selected_columns for this role
            for cols_record in
                select selected_columns
                from (select distinct selected_columns from unnest(subscriptions) s where s.claims_role = working_role) t
                order by coalesce(array_to_string(selected_columns, ','), '')
            loop
                working_selected_columns := cols_record.selected_columns;

                output = jsonb_build_object(
                    'schema', wal ->> 'schema',
                    'table', wal ->> 'table',
                    'type', action,
                    'commit_timestamp', to_char(
                        ((wal ->> 'timestamp')::timestamptz at time zone 'utc'),
                        'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
                    ),
                    'columns', (
                        select
                            jsonb_agg(
                                jsonb_build_object(
                                    'name', pa.attname,
                                    'type', pt.typname
                                )
                                order by pa.attnum asc
                            )
                        from
                            pg_attribute pa
                            join pg_type pt
                                on pa.atttypid = pt.oid
                            left join (
                                select unnest(conkey) as pkey_attnum
                                from pg_constraint
                                where conrelid = entity_ and contype = 'p'
                            ) pk on pk.pkey_attnum = pa.attnum
                        where
                            attrelid = entity_
                            and attnum > 0
                            and pg_catalog.has_column_privilege(working_role, entity_, pa.attname, 'SELECT')
                            and (working_selected_columns is null or pa.attname = any(working_selected_columns) or pk.pkey_attnum is not null)
                    )
                )
                -- Add "record" key for insert and update
                || case
                    when action in ('INSERT', 'UPDATE') then
                        jsonb_build_object(
                            'record',
                            (
                                select
                                    jsonb_object_agg(
                                        -- if unchanged toast, get column name and value from old record
                                        coalesce((c).name, (oc).name),
                                        case
                                            when (c).name is null then (oc).value
                                            else (c).value
                                        end
                                    )
                                from
                                    unnest(columns) c
                                    full outer join unnest(old_columns) oc
                                        on (c).name = (oc).name
                                where
                                    coalesce((c).is_selectable, (oc).is_selectable)
                                    and (working_selected_columns is null or coalesce((c).name, (oc).name) = any(working_selected_columns) or coalesce((c).is_pkey, (oc).is_pkey))
                                    and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                            )
                        )
                    else '{}'::jsonb
                end
                -- Add "old_record" key for update and delete
                || case
                    when action = 'UPDATE' then
                        jsonb_build_object(
                                'old_record',
                                (
                                    select jsonb_object_agg((c).name, (c).value)
                                    from unnest(old_columns) c
                                    where
                                        (c).is_selectable
                                        and (working_selected_columns is null or (c).name = any(working_selected_columns) or (c).is_pkey)
                                        and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                                )
                            )
                    when action = 'DELETE' then
                        jsonb_build_object(
                            'old_record',
                            (
                                select jsonb_object_agg((c).name, (c).value)
                                from unnest(old_columns) c
                                where
                                    (c).is_selectable
                                    and (working_selected_columns is null or (c).name = any(working_selected_columns) or (c).is_pkey)
                                    and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                                    and ( not is_rls_enabled or (c).is_pkey ) -- if RLS enabled, we can't secure deletes so filter to pkey
                            )
                        )
                    else '{}'::jsonb
                end;

                -- Filter visible_role_sub_ids to those matching the current selected_columns group
                visible_to_subscription_ids = coalesce(
                    (
                        select array_agg(s.subscription_id)
                        from unnest(subscriptions) s
                        where s.claims_role = working_role
                          and (s.selected_columns is not distinct from working_selected_columns)
                          and s.subscription_id = any(visible_role_sub_ids)
                    ),
                    '{}'::uuid[]
                );

                return next (
                    output,
                    is_rls_enabled,
                    visible_to_subscription_ids,
                    case
                        when error_record_exceeds_max_size then array['Error 413: Payload Too Large']
                        else '{}'
                    end
                )::realtime.wal_rls;
            end loop;

        end if;
    end loop;

    perform set_config('role', null, true);
end;
$$;


ALTER FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) OWNER TO supabase_realtime_admin;

--
-- Name: authorize(text, text, text, text, text, text[], text[]); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.authorize(role_name text, topic_name text, claims text, sub text, headers text, read_extensions text[], write_extensions text[], OUT read_allowed boolean[], OUT write_allowed boolean[]) RETURNS record
    LANGUAGE plpgsql
    AS $$
declare
  probe_ids uuid[];
  probe_inserted_at timestamp := now() at time zone 'utc';
  visible_ids uuid[];
  ext text;
  allowed boolean;
begin
  -- The probe inserts are rolled back, but they still give the transaction an xid, so it ends
  -- in a commit. Nothing durable was written, so skip waiting on the WAL flush and sync standbys.
  -- Set outside the block below, whose rollback would undo it.
  perform set_config('synchronous_commit', 'off', true);

  -- The RAISE at the end of this block rolls back everything in it.
  begin
    probe_ids := array(select gen_random_uuid() from unnest(read_extensions));

    insert into realtime.messages (id, topic, extension, inserted_at, updated_at)
    select p.id, topic_name, p.extension, probe_inserted_at, probe_inserted_at
    from unnest(probe_ids, read_extensions) as p(id, extension);

    perform set_config('role', role_name, true),
            set_config('realtime.topic', topic_name, true),
            set_config('request.jwt.claims', claims, true),
            set_config('request.jwt.claim.sub', sub, true),
            set_config('request.jwt.claim.role', role_name, true),
            set_config('request.headers', headers, true);

    -- One lookup for every probe, by the full primary key. Skipped without probes, so the
    -- SELECT policies are not planned for a write.
    if cardinality(probe_ids) > 0 then
      visible_ids := array(
        select m.id
        from realtime.messages m
        where m.inserted_at = probe_inserted_at
          and m.id = any(probe_ids));
    end if;

    read_allowed := array(
      select p.id = any(visible_ids)
      from unnest(probe_ids) with ordinality as p(id, n)
      order by p.n);

    write_allowed := '{}';

    foreach ext in array write_extensions loop
      begin
        insert into realtime.messages (topic, extension, inserted_at, updated_at)
        values (topic_name, ext, now() at time zone 'utc', now() at time zone 'utc');

        allowed := true;
      exception when insufficient_privilege then
        allowed := false;
      end;

      write_allowed := write_allowed || allowed;
    end loop;

    raise sqlstate 'RTA01';
  exception when sqlstate 'RTA01' then
    null;
  end;
end;
$$;


ALTER FUNCTION realtime.authorize(role_name text, topic_name text, claims text, sub text, headers text, read_extensions text[], write_extensions text[], OUT read_allowed boolean[], OUT write_allowed boolean[]) OWNER TO supabase_realtime_admin;

--
-- Name: broadcast_changes(text, text, text, text, text, record, record, text); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text DEFAULT 'ROW'::text) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
    -- Declare a variable to hold the JSONB representation of the row
    row_data jsonb := '{}'::jsonb;
BEGIN
    IF level = 'STATEMENT' THEN
        RAISE EXCEPTION 'function can only be triggered for each row, not for each statement';
    END IF;
    -- Check the operation type and handle accordingly
    IF operation = 'INSERT' OR operation = 'UPDATE' OR operation = 'DELETE' THEN
        row_data := jsonb_build_object('old_record', OLD, 'record', NEW, 'operation', operation, 'table', table_name, 'schema', table_schema);
        PERFORM realtime.send (row_data, event_name, topic_name);
    ELSE
        RAISE EXCEPTION 'Unexpected operation type: %', operation;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Failed to process the row: %', SQLERRM;
END;

$$;


ALTER FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text) OWNER TO supabase_realtime_admin;

--
-- Name: build_prepared_statement_sql(text, regclass, realtime.wal_column[]); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) RETURNS text
    LANGUAGE sql
    AS $$
      /*
      Builds a sql string that, if executed, creates a prepared statement to
      tests retrive a row from *entity* by its primary key columns.
      Example
          select realtime.build_prepared_statement_sql('public.notes', '{"id"}'::text[], '{"bigint"}'::text[])
      */
          select
      'prepare ' || prepared_statement_name || ' as
          select
              exists(
                  select
                      1
                  from
                      ' || entity || '
                  where
                      ' || string_agg(quote_ident(pkc.name) || '=' || quote_nullable(pkc.value #>> '{}') , ' and ') || '
              )'
          from
              unnest(columns) pkc
          where
              pkc.is_pkey
          group by
              entity
      $$;


ALTER FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) OWNER TO supabase_realtime_admin;

--
-- Name: cast(text, regtype); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime."cast"(val text, type_ regtype) RETURNS jsonb
    LANGUAGE plpgsql IMMUTABLE
    AS $$
declare
  res jsonb;
begin
  if type_::text = 'bytea' then
    return to_jsonb(val);
  end if;
  execute format('select to_jsonb(%L::'|| type_::text || ')', val) into res;
  return res;
end
$$;


ALTER FUNCTION realtime."cast"(val text, type_ regtype) OWNER TO supabase_realtime_admin;

--
-- Name: check_equality_op(realtime.equality_op, regtype, text, text); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) RETURNS boolean
    LANGUAGE plpgsql IMMUTABLE
    AS $$
/*
Casts *val_1* and *val_2* as type *type_* and check the *op* condition for truthiness
*/
declare
    op_symbol text = (
        case
            when op = 'eq' then '='
            when op = 'neq' then '!='
            when op = 'lt' then '<'
            when op = 'lte' then '<='
            when op = 'gt' then '>'
            when op = 'gte' then '>='
            when op = 'in' then '= any'
            else 'UNKNOWN OP'
        end
    );
    res boolean;
begin
    execute format(
        'select %L::'|| type_::text || ' ' || op_symbol
        || ' ( %L::'
        || (
            case
                when op = 'in' then type_::text || '[]'
                else type_::text end
        )
        || ')', val_1, val_2) into res;
    return res;
end;
$$;


ALTER FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) OWNER TO supabase_realtime_admin;

--
-- Name: check_equality_op(realtime.equality_op, regtype, text, text, boolean); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) RETURNS boolean
    LANGUAGE plpgsql STABLE
    AS $$
declare
    op_symbol text;
    res boolean;
begin
    -- IS DISTINCT FROM / IS NOT DISTINCT FROM: infix, both sides typed literals
    if op = 'isdistinct' then
        execute format(
            'select %L::%s %s %L::%s',
            val_1,
            type_::text,
            case when negate then 'IS NOT DISTINCT FROM' else 'IS DISTINCT FROM' end,
            val_2,
            type_::text
        ) into res;
        return res;
    end if;

    -- IS requires a keyword RHS (NULL, TRUE, FALSE, UNKNOWN), not a typed literal
    if op = 'is' then
        if val_2 not in ('null', 'true', 'false', 'unknown') then
            raise exception 'invalid value for is filter: must be null, true, false, or unknown';
        end if;
        execute format(
            'select %L::%s %s %s',
            val_1,
            type_::text,
            case when negate then 'IS NOT' else 'IS' end,
            upper(val_2)
        ) into res;
        return res;
    end if;

    op_symbol = case
        when op = 'eq'    then '='
        when op = 'neq'   then '!='
        when op = 'lt'    then '<'
        when op = 'lte'   then '<='
        when op = 'gt'    then '>'
        when op = 'gte'   then '>='
        when op = 'in'    then '= any'
        when op = 'like'   then 'LIKE'
        when op = 'ilike'  then 'ILIKE'
        when op = 'match'  then '~'
        when op = 'imatch' then '~*'
        else null
    end;

    if op_symbol is null then
        raise exception 'unsupported equality operator: %', op::text;
    end if;

    execute format(
        'select %L::%s %s (%L::%s)',
        val_1,
        type_::text,
        op_symbol,
        val_2,
        case when op = 'in' then type_::text || '[]' else type_::text end
    ) into res;

    return case when negate then not res else res end;
end;
$$;


ALTER FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) OWNER TO supabase_realtime_admin;

--
-- Name: filters_hash(realtime.user_defined_filter[]); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) RETURNS bytea
    LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
    AS $$
  select pg_catalog.int8send(pg_catalog.hash_array_extended(filters, 0))
      || pg_catalog.int8send(pg_catalog.hash_array_extended(filters, 1))
$$;


ALTER FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) OWNER TO supabase_realtime_admin;

--
-- Name: is_visible_through_filters(realtime.wal_column[], realtime.user_defined_filter[]); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) RETURNS boolean
    LANGUAGE sql STABLE
    AS $$
    select
        filters is null
        or array_length(filters, 1) is null
        or coalesce(
            count(col.name) = count(1)
            and sum(
                realtime.check_equality_op(
                    op:=f.op,
                    type_:=coalesce(col.type_oid::regtype, col.type_name::regtype),
                    val_1:=col.value #>> '{}',
                    val_2:=f.value,
                    negate:=coalesce(f.negate, false)
                )::int
            ) filter (where col.name is not null) = count(col.name),
            false
        )
    from
        unnest(filters) f
        left join unnest(columns) col
            on f.column_name = col.name;
$$;


ALTER FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) OWNER TO supabase_realtime_admin;

--
-- Name: list_changes(name, name, integer, integer); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) RETURNS TABLE(wal jsonb, is_rls_enabled boolean, subscription_ids uuid[], errors text[], slot_changes_count bigint)
    LANGUAGE sql
    SET log_min_messages TO 'fatal'
    AS $$
  WITH pub AS (
    SELECT
      concat_ws(
        ',',
        CASE WHEN bool_or(pubinsert) THEN 'insert' ELSE NULL END,
        CASE WHEN bool_or(pubupdate) THEN 'update' ELSE NULL END,
        CASE WHEN bool_or(pubdelete) THEN 'delete' ELSE NULL END
      ) AS w2j_actions,
      coalesce(
        string_agg(
          realtime.quote_wal2json(format('%I.%I', schemaname, tablename)::regclass),
          ','
        ) filter (WHERE ppt.tablename IS NOT NULL),
        ''
      ) AS w2j_add_tables
    FROM pg_publication pp
    LEFT JOIN pg_publication_tables ppt ON pp.pubname = ppt.pubname
    WHERE pp.pubname = publication
    GROUP BY pp.pubname
    LIMIT 1
  ),
  -- MATERIALIZED ensures pg_logical_slot_get_changes is called exactly once
  w2j AS MATERIALIZED (
    SELECT x.*, pub.w2j_add_tables
    FROM pub,
         pg_logical_slot_get_changes(
           slot_name, null, max_changes,
           'include-pk', 'true',
           'include-transaction', 'false',
           'include-timestamp', 'true',
           'include-type-oids', 'true',
           'format-version', '2',
           'actions', pub.w2j_actions,
           'add-tables', pub.w2j_add_tables
         ) x
  ),
  slot_count AS (
    SELECT count(*)::bigint AS cnt
    FROM w2j
    WHERE w2j.w2j_add_tables <> ''
  ),
  rls_filtered AS (
    SELECT xyz.wal, xyz.is_rls_enabled, xyz.subscription_ids, xyz.errors
    FROM w2j,
         realtime.apply_rls(
           wal := w2j.data::jsonb,
           max_record_bytes := max_record_bytes
         ) xyz(wal, is_rls_enabled, subscription_ids, errors)
    WHERE w2j.w2j_add_tables <> ''
      AND xyz.subscription_ids[1] IS NOT NULL
  )
  SELECT rf.wal, rf.is_rls_enabled, rf.subscription_ids, rf.errors, sc.cnt
  FROM rls_filtered rf, slot_count sc

  UNION ALL

  SELECT null, null, null, null, sc.cnt
  FROM slot_count sc
  WHERE NOT EXISTS (SELECT 1 FROM rls_filtered)
$$;


ALTER FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) OWNER TO supabase_realtime_admin;

--
-- Name: list_changes_sync(name, name, integer, integer); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.list_changes_sync(publication name, slot_name name, max_changes integer, max_record_bytes integer) RETURNS TABLE(wal jsonb, is_rls_enabled boolean, subscription_ids uuid[], errors text[], slot_changes_count bigint)
    LANGUAGE sql
    SET log_min_messages TO 'fatal'
    AS $$
  WITH pub AS (
    SELECT
      concat_ws(
        ',',
        CASE WHEN bool_or(pubinsert) THEN 'insert' ELSE NULL END,
        CASE WHEN bool_or(pubupdate) THEN 'update' ELSE NULL END,
        CASE WHEN bool_or(pubdelete) THEN 'delete' ELSE NULL END
      ) AS w2j_actions,
      coalesce(
        string_agg(
          realtime.quote_wal2json(format('%I.%I', schemaname, tablename)::regclass),
          ','
        ) filter (WHERE ppt.tablename IS NOT NULL),
        ''
      ) AS w2j_add_tables
    FROM pg_publication pp
    LEFT JOIN pg_publication_tables ppt ON pp.pubname = ppt.pubname
    WHERE pp.pubname = publication
    GROUP BY pp.pubname
    LIMIT 1
  ),
  -- MATERIALIZED ensures the slot is read exactly once.
  consumed AS MATERIALIZED (
    SELECT x.*, pub.w2j_add_tables
    FROM pub,
         realtime.settled_changes(
           slot_name, max_changes,
           'include-pk', 'true',
           'include-transaction', 'false',
           'include-timestamp', 'true',
           'include-type-oids', 'true',
           'format-version', '2',
           'actions', pub.w2j_actions,
           'add-tables', pub.w2j_add_tables
         ) x
  ),
  slot_count AS (
    SELECT count(*)::bigint AS cnt
    FROM consumed
    WHERE consumed.w2j_add_tables <> ''
  ),
  rls_filtered AS (
    SELECT xyz.wal, xyz.is_rls_enabled, xyz.subscription_ids, xyz.errors
    FROM consumed,
         realtime.apply_rls(
           wal := consumed.data::jsonb,
           max_record_bytes := max_record_bytes
         ) xyz(wal, is_rls_enabled, subscription_ids, errors)
    WHERE consumed.w2j_add_tables <> ''
      AND xyz.subscription_ids[1] IS NOT NULL
  )
  SELECT rf.wal, rf.is_rls_enabled, rf.subscription_ids, rf.errors, sc.cnt
  FROM rls_filtered rf, slot_count sc

  UNION ALL

  SELECT null, null, null, null, sc.cnt
  FROM slot_count sc
  WHERE NOT EXISTS (SELECT 1 FROM rls_filtered)
$$;


ALTER FUNCTION realtime.list_changes_sync(publication name, slot_name name, max_changes integer, max_record_bytes integer) OWNER TO supabase_realtime_admin;

--
-- Name: quote_wal2json(regclass); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.quote_wal2json(entity regclass) RETURNS text
    LANGUAGE sql IMMUTABLE STRICT
    AS $$
  SELECT
    realtime.wal2json_escape_identifier(nsp.nspname::text)
    || '.'
    || realtime.wal2json_escape_identifier(pc.relname::text)
  FROM pg_class pc
  JOIN pg_namespace nsp ON pc.relnamespace = nsp.oid
  WHERE pc.oid = entity
$$;


ALTER FUNCTION realtime.quote_wal2json(entity regclass) OWNER TO supabase_realtime_admin;

--
-- Name: send(jsonb, text, text, boolean); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean DEFAULT true) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
  generated_id uuid;
  final_payload jsonb;
BEGIN
  BEGIN
    generated_id := gen_random_uuid();

    -- Add the generated UUID as 'id' to object payloads that don't have one
    IF jsonb_typeof(payload) <> 'object' OR payload ? 'id' THEN
      final_payload := payload;
    ELSE
      final_payload := jsonb_set(payload, '{id}', to_jsonb(generated_id));
    END IF;

    -- Set the topic configuration
    EXECUTE format('SET LOCAL realtime.topic TO %L', topic);

    INSERT INTO realtime.messages (id, payload, event, topic, private, extension)
    VALUES (generated_id, final_payload, event, topic, private, 'broadcast');
  EXCEPTION
    WHEN OTHERS THEN
      RAISE WARNING 'WarnSendingBroadcastMessage: %', SQLERRM;
  END;
END;
$$;


ALTER FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean) OWNER TO supabase_realtime_admin;

--
-- Name: send_binary(bytea, text, text, boolean); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean DEFAULT true) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
  generated_id uuid;
BEGIN
  BEGIN
    generated_id := gen_random_uuid();

    EXECUTE format('SET LOCAL realtime.topic TO %L', topic);

    INSERT INTO realtime.messages (id, binary_payload, event, topic, private, extension)
    VALUES (generated_id, payload, event, topic, private, 'broadcast');
  EXCEPTION
    WHEN OTHERS THEN
      RAISE WARNING 'WarnSendingBroadcastMessage: %', SQLERRM;
  END;
END;
$$;


ALTER FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean) OWNER TO supabase_realtime_admin;

--
-- Name: settled_changes(name, integer, text[]); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.settled_changes(slot_name name, max_changes integer, VARIADIC opts text[]) RETURNS TABLE(lsn pg_lsn, xid xid, data text)
    LANGUAGE plpgsql
    AS $$
declare
  upto pg_lsn;
  total bigint;
  xids xid[];
  starts bigint[];
  snapshot pg_snapshot;
  running_xids xid[];
  xmax_age int;
  cut bigint;
begin
  -- Each statement in a volatile function takes its own snapshot, which is what lets the
  -- check below see a writer that was still in flight when the peek ran. Under REPEATABLE
  -- READ the snapshot never advances, so a deferred change would never be released.
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'realtime.settled_changes requires READ COMMITTED';
  end if;

  -- The peek and the read below cover the same WAL, so the read cannot reach a commit the
  -- check never saw.
  upto := pg_current_wal_flush_lsn();

  -- One entry per transaction, in commit order: its xid and the position of its first
  -- change. The peek uses the caller's own options, so max_changes counts exactly what the
  -- read counts. A non-transactional logical message is emitted as soon as it is decoded,
  -- tagged with the xid of whatever transaction wrote it, so it does not mark where that
  -- transaction starts.
  select coalesce(sum(g.n), 0),
         array_agg(g.x order by g.first) filter (where g.first is not null),
         array_agg(g.first order by g.first) filter (where g.first is not null)
    into total, xids, starts
    from (
      select p.xid as x, count(*) as n,
             min(p.ord) filter (where not case
               when starts_with(p.data, '{"action":"M"') then (p.data::jsonb->>'transactional')::boolean is false
               else false
             end) as first
      from pg_logical_slot_peek_changes(slot_name, upto, max_changes, variadic opts)
           with ordinality as p(lsn, xid, data, ord)
      group by p.xid
    ) g;

  -- Nothing for the caller, but the slot still has to move past what the peek covered.
  if total = 0 then
    perform pg_replication_slot_advance(slot_name, upto);
    return;
  end if;

  if xids is not null then
    -- Taken after the peek is materialized, so a writer that was still in flight during
    -- decoding is guaranteed to show up here.
    snapshot := pg_current_snapshot();

    -- A commit record reaches the WAL before the writer leaves the proc array, so a change
    -- can be decoded while its row is invisible. apply_rls would resolve a policy against a
    -- row it cannot see and authorize it for nobody, while the read consumed it regardless.
    --
    -- xip lists transactions running when the snapshot was taken. It does not cover a writer
    -- whose xid sits at or beyond xmax, which never appears there, so the horizon is checked
    -- too. age() counts backwards from the current xid and so compares correctly across
    -- wraparound.
    select coalesce(array_agg(running.x::xid), array[]::xid[])
      into running_xids
      from pg_snapshot_xip(snapshot) running(x);
    xmax_age := age(pg_snapshot_xmax(snapshot)::xid);

    select min(u.s) into cut
      from unnest(xids, starts) as u(x, s)
      where u.x = any(running_xids) or age(u.x) <= xmax_age;
  end if;

  -- The read stops right after the commit that brings its count to upto_nchanges, so the
  -- count of changes in front of the first unsettled transaction stops it just before that
  -- transaction.
  if cut is null then
    return query
      select p.* from pg_logical_slot_get_changes(slot_name, upto, max_changes, variadic opts) p;
  elsif cut > 1 then
    return query
      select p.* from pg_logical_slot_get_changes(slot_name, upto, (cut - 1)::int, variadic opts) p;
  end if;
end;
$$;


ALTER FUNCTION realtime.settled_changes(slot_name name, max_changes integer, VARIADIC opts text[]) OWNER TO supabase_realtime_admin;

--
-- Name: subscription_check_filters(); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.subscription_check_filters() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
declare
    col_names text[] = coalesce(
            array_agg(a.attname order by a.attnum),
            '{}'::text[]
        )
        from
            pg_catalog.pg_attribute a
        where
            a.attrelid = new.entity
            and a.attnum > 0
            and not a.attisdropped
            and pg_catalog.has_column_privilege(
                (new.claims ->> 'role'),
                a.attrelid,
                a.attnum,
                'SELECT'
            );
    filter realtime.user_defined_filter;
    col_type regtype;
    in_val jsonb;
    selected_col text;
begin
    for filter in select * from unnest(new.filters) loop
        if not filter.column_name = any(col_names) then
            raise exception 'invalid column for filter %', filter.column_name;
        end if;

        col_type = (
            select atttypid::regtype
            from pg_catalog.pg_attribute
            where attrelid = new.entity
                  and attname = filter.column_name
        );
        if col_type is null then
            raise exception 'failed to lookup type for column %', filter.column_name;
        end if;

        if filter.op = 'in'::realtime.equality_op then
            in_val = realtime.cast(filter.value, (col_type::text || '[]')::regtype);
            if coalesce(jsonb_array_length(in_val), 0) > 100 then
                raise exception 'too many values for `in` filter. Maximum 100';
            end if;
        elsif filter.op = 'is'::realtime.equality_op then
            -- `is` requires a keyword RHS rather than a typed literal
            if filter.value not in ('null', 'true', 'false', 'unknown') then
                raise exception 'invalid value for is filter: must be null, true, false, or unknown';
            end if;
            -- IS NULL works for any type, but IS TRUE/FALSE/UNKNOWN require a boolean
            -- operand. Reject the non-null keywords on non-boolean columns here so they
            -- don't abort apply_rls at WAL time.
            if filter.value <> 'null' and col_type <> 'boolean'::regtype then
                raise exception 'is % filter requires a boolean column, got %', filter.value, col_type::text;
            end if;
        elsif filter.op in ('like'::realtime.equality_op, 'ilike'::realtime.equality_op) then
            -- like/ilike apply the text pattern operator (~~); reject column types that
            -- have no such operator instead of failing at WAL time
            if not exists (
                select 1 from pg_catalog.pg_operator
                where oprname = '~~' and oprleft = col_type
            ) then
                raise exception 'operator % requires a text-compatible column type, got %', filter.op::text, col_type::text;
            end if;
        elsif filter.op in ('match'::realtime.equality_op, 'imatch'::realtime.equality_op) then
            -- match/imatch apply the regex operators ~ / ~*; reject column types that have
            -- no such operator (e.g. integer) instead of failing at WAL time, mirroring the
            -- like/ilike guard above.
            if not exists (
                select 1 from pg_catalog.pg_operator
                where oprname = case when filter.op = 'imatch'::realtime.equality_op then '~*' else '~' end
                  and oprleft = col_type
                  and oprright = col_type
                  and oprresult = 'boolean'::regtype
            ) then
                raise exception 'operator % requires a text-compatible column type, got %', filter.op::text, col_type::text;
            end if;
            -- validate the regex eagerly so a bad pattern is rejected here, not inside
            -- apply_rls where it would abort the WAL stream for the entity
            begin
                perform '' ~ filter.value;
            exception when others then
                raise exception 'invalid regular expression for % filter: %', filter.op::text, sqlerrm;
            end;
        else
            -- eq/neq/lt/lte/gt/gte: value must be coercable to the type
            perform realtime.cast(filter.value, col_type);
        end if;
    end loop;

    if new.selected_columns is not null then
        for selected_col in select * from unnest(new.selected_columns) loop
            if not selected_col = any(col_names) then
                raise exception 'invalid column for select %', selected_col;
            end if;
        end loop;
    end if;

    -- Apply consistent order to filters so the unique constraint can't be tricked by a
    -- different filter order. negate is part of the sort key.
    new.filters = coalesce(
        array_agg(f order by f.column_name, f.op, f.value, f.negate),
        '{}'
    ) from unnest(new.filters) f;

    -- Normalize selected_columns order so ARRAY['a','b'] and ARRAY['b','a'] are treated
    -- as the same subscription group in apply_rls. Preserve an empty array as '{}'
    -- ("primary keys only") so it stays distinct from NULL ("all columns"); array_agg
    -- over an empty set would otherwise collapse '{}' back to NULL.
    if new.selected_columns is not null then
        new.selected_columns = coalesce(
            (
                select array_agg(c order by c)
                from unnest(new.selected_columns) c
            ),
            '{}'::text[]
        );
    end if;

    return new;
end;
$$;


ALTER FUNCTION realtime.subscription_check_filters() OWNER TO supabase_realtime_admin;

--
-- Name: to_regrole(text); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.to_regrole(role_name text) RETURNS regrole
    LANGUAGE sql IMMUTABLE
    AS $$ select role_name::regrole $$;


ALTER FUNCTION realtime.to_regrole(role_name text) OWNER TO supabase_realtime_admin;

--
-- Name: topic(); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.topic() RETURNS text
    LANGUAGE sql STABLE
    AS $$
select nullif(current_setting('realtime.topic', true), '')::text;
$$;


ALTER FUNCTION realtime.topic() OWNER TO supabase_realtime_admin;

--
-- Name: wal2json_escape_identifier(text); Type: FUNCTION; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE FUNCTION realtime.wal2json_escape_identifier(name text) RETURNS text
    LANGUAGE sql IMMUTABLE STRICT
    AS $$
  -- Prefix `\`, `,`, `.`, and any whitespace with `\`
  SELECT regexp_replace(name, '([\\,.[:space:]])', '\\\1', 'g')
$$;


ALTER FUNCTION realtime.wal2json_escape_identifier(name text) OWNER TO supabase_realtime_admin;

--
-- Name: allow_any_operation(text[]); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.allow_any_operation(expected_operations text[]) RETURNS boolean
    LANGUAGE sql STABLE
    AS $$
  WITH current_operation AS (
    SELECT storage.operation() AS raw_operation
  ),
  normalized AS (
    SELECT CASE
      WHEN raw_operation LIKE 'storage.%' THEN substr(raw_operation, 9)
      ELSE raw_operation
    END AS current_operation
    FROM current_operation
  )
  SELECT EXISTS (
    SELECT 1
    FROM normalized n
    CROSS JOIN LATERAL unnest(expected_operations) AS expected_operation
    WHERE expected_operation IS NOT NULL
      AND expected_operation <> ''
      AND n.current_operation = CASE
        WHEN expected_operation LIKE 'storage.%' THEN substr(expected_operation, 9)
        ELSE expected_operation
      END
  );
$$;


ALTER FUNCTION storage.allow_any_operation(expected_operations text[]) OWNER TO supabase_storage_admin;

--
-- Name: allow_only_operation(text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.allow_only_operation(expected_operation text) RETURNS boolean
    LANGUAGE sql STABLE
    AS $$
  WITH current_operation AS (
    SELECT storage.operation() AS raw_operation
  ),
  normalized AS (
    SELECT
      CASE
        WHEN raw_operation LIKE 'storage.%' THEN substr(raw_operation, 9)
        ELSE raw_operation
      END AS current_operation,
      CASE
        WHEN expected_operation LIKE 'storage.%' THEN substr(expected_operation, 9)
        ELSE expected_operation
      END AS requested_operation
    FROM current_operation
  )
  SELECT CASE
    WHEN requested_operation IS NULL OR requested_operation = '' THEN FALSE
    ELSE COALESCE(current_operation = requested_operation, FALSE)
  END
  FROM normalized;
$$;


ALTER FUNCTION storage.allow_only_operation(expected_operation text) OWNER TO supabase_storage_admin;

--
-- Name: can_insert_object(text, text, uuid, jsonb); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.can_insert_object(bucketid text, name text, owner uuid, metadata jsonb) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO "storage"."objects" ("bucket_id", "name", "owner", "metadata") VALUES (bucketid, name, owner, metadata);
  -- hack to rollback the successful insert
  RAISE sqlstate 'PT200' using
  message = 'ROLLBACK',
  detail = 'rollback successful insert';
END
$$;


ALTER FUNCTION storage.can_insert_object(bucketid text, name text, owner uuid, metadata jsonb) OWNER TO supabase_storage_admin;

--
-- Name: delete_lifecycle_objects(uuid[]); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) RETURNS TABLE(id uuid, is_delete_marker boolean, metadata jsonb)
    LANGUAGE plpgsql
    AS $$
DECLARE
    object_id uuid;
    deleted_row storage.objects%ROWTYPE;
    deleted_ids uuid[];
    deleted_markers boolean[];
    deleted_metadata jsonb[];
    bulk_deleted boolean := false;
BEGIN
    -- Surface pre-existing deferred violations instead of treating them as blocked rows.
    SET CONSTRAINTS ALL IMMEDIATE;
    PERFORM set_config('storage.allow_delete_query', 'true', true);

    -- One subxact keeps the subxid cache from overflowing; rows return only once it commits.
    BEGIN
        WITH deleted AS (
            DELETE FROM storage.objects AS object_row
              WHERE object_row.id = ANY(object_ids) AND object_row.archived_at IS NOT NULL
              RETURNING object_row.id, object_row.is_delete_marker, object_row.metadata
        )
        SELECT array_agg(deleted.id), array_agg(deleted.is_delete_marker), array_agg(deleted.metadata)
          INTO deleted_ids, deleted_markers, deleted_metadata
          FROM deleted;
        bulk_deleted := true;
    EXCEPTION
        WHEN OTHERS THEN
            -- User triggers may use insufficient_privilege to block a row.
            IF SQLSTATE <> '42501' AND left(SQLSTATE, 2) IN ('08', '40', '42', '53', '55', '57', '58', 'XX') THEN
                RAISE;
            END IF;
    END;
    IF bulk_deleted THEN
        RETURN QUERY SELECT * FROM unnest(deleted_ids, deleted_markers, deleted_metadata);
        RETURN;
    END IF;

    FOREACH object_id IN ARRAY object_ids LOOP
        BEGIN
            DELETE FROM storage.objects AS object_row
              WHERE object_row.id = object_id AND object_row.archived_at IS NOT NULL
              RETURNING object_row.* INTO deleted_row;
            IF FOUND THEN
                id := deleted_row.id;
                is_delete_marker := deleted_row.is_delete_marker;
                metadata := deleted_row.metadata;
                RETURN NEXT;
            END IF;
        EXCEPTION
            WHEN OTHERS THEN
                IF SQLSTATE <> '42501' AND left(SQLSTATE, 2) IN ('08', '40', '42', '53', '55', '57', '58', 'XX') THEN
                    RAISE;
                END IF;
        END;
    END LOOP;
END;
$$;


ALTER FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) OWNER TO supabase_storage_admin;

--
-- Name: enforce_bucket_lifecycle_service_role(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.enforce_bucket_lifecycle_service_role() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog'
    AS $$
BEGIN
  IF current_user::text IS DISTINCT FROM TG_ARGV[0] THEN
    -- Keep this check AFTER caller RLS accepts the proposed row. The API
    -- recognizes this exact signal after rolling back its permission probe.
    RAISE EXCEPTION 'bucket control columns may only be changed by the configured storage service role'
      USING ERRCODE = 'PST01',
            SCHEMA = TG_TABLE_SCHEMA,
            TABLE = TG_TABLE_NAME,
            CONSTRAINT = TG_NAME;
  END IF;

  RETURN NULL;
END;
$$;


ALTER FUNCTION storage.enforce_bucket_lifecycle_service_role() OWNER TO supabase_storage_admin;

--
-- Name: enforce_bucket_name_length(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.enforce_bucket_name_length() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
    if length(new.name) > 100 then
        raise exception 'bucket name "%" is too long (% characters). Max is 100.', new.name, length(new.name);
    end if;
    return new;
end;
$$;


ALTER FUNCTION storage.enforce_bucket_name_length() OWNER TO supabase_storage_admin;

--
-- Name: enforce_versioning_status_transition(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.enforce_versioning_status_transition() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.versioning_status = OLD.versioning_status THEN
        RETURN NEW;
    END IF;

    IF NEW.versioning_status = 'DISABLED' OR
       (OLD.versioning_status = 'DISABLED' AND NEW.versioning_status = 'SUSPENDED') THEN
        RAISE EXCEPTION 'Cannot transition bucket versioning status from % to %',
            OLD.versioning_status, NEW.versioning_status;
    END IF;

    RETURN NEW;
END;
$$;


ALTER FUNCTION storage.enforce_versioning_status_transition() OWNER TO supabase_storage_admin;

--
-- Name: extension(text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.extension(name text) RETURNS text
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
    _filename text;
BEGIN
    -- Split on "/" to get path segments
    SELECT string_to_array(name, '/') INTO _parts;
    -- Get the last path segment (the actual filename)
    SELECT _parts[array_length(_parts, 1)] INTO _filename;
    -- Extract extension: reverse, split on '.', then reverse again
    RETURN reverse(split_part(reverse(_filename), '.', 1));
END
$$;


ALTER FUNCTION storage.extension(name text) OWNER TO supabase_storage_admin;

--
-- Name: filename(text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.filename(name text) RETURNS text
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
BEGIN
    SELECT string_to_array(name, '/') INTO _parts;
    RETURN _parts[array_length(_parts, 1)];
END
$$;


ALTER FUNCTION storage.filename(name text) OWNER TO supabase_storage_admin;

--
-- Name: foldername(text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.foldername(name text) RETURNS text[]
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
BEGIN
    -- Split on "/" to get path segments
    SELECT string_to_array(name, '/') INTO _parts;
    -- Return everything except the last segment
    RETURN _parts[1 : array_length(_parts,1) - 1];
END
$$;


ALTER FUNCTION storage.foldername(name text) OWNER TO supabase_storage_admin;

--
-- Name: get_common_prefix(text, text, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.get_common_prefix(p_key text, p_prefix text, p_delimiter text) RETURNS text
    LANGUAGE sql IMMUTABLE
    AS $$
SELECT CASE
    WHEN p_delimiter <> ''
         AND position(p_delimiter IN substring(p_key FROM length(p_prefix) + 1)) > 0
    THEN left(
        p_key,
        length(p_prefix)
            + position(p_delimiter IN substring(p_key FROM length(p_prefix) + 1))
            + length(p_delimiter) - 1
    )
    ELSE NULL
END;
$$;


ALTER FUNCTION storage.get_common_prefix(p_key text, p_prefix text, p_delimiter text) OWNER TO supabase_storage_admin;

--
-- Name: get_size_by_bucket(text, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.get_size_by_bucket(noncurrent_versions text DEFAULT 'include'::text, delete_markers text DEFAULT 'include'::text) RETURNS TABLE(size bigint, bucket_id text)
    LANGUAGE plpgsql STABLE
    AS $$
BEGIN
    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'include');
    delete_markers := COALESCE(delete_markers, 'include');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'include';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'include';
    END IF;

    return query
        select sum((metadata->>'size')::bigint)::bigint as size, obj.bucket_id
        from "storage".objects as obj
        where (noncurrent_versions != 'exclude' OR obj.archived_at IS NULL)
          and (noncurrent_versions != 'only' OR obj.archived_at IS NOT NULL)
          and (delete_markers != 'exclude' OR NOT obj.is_delete_marker)
          and (delete_markers != 'only' OR obj.is_delete_marker)
        group by obj.bucket_id;
END
$$;


ALTER FUNCTION storage.get_size_by_bucket(noncurrent_versions text, delete_markers text) OWNER TO supabase_storage_admin;

--
-- Name: list_multipart_uploads_with_delimiter(text, text, text, integer, text, text, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.list_multipart_uploads_with_delimiter(bucket_id text, prefix_param text, delimiter_param text, max_keys integer DEFAULT 100, next_key_token text DEFAULT ''::text, next_upload_token text DEFAULT ''::text, raw_prefix_param text DEFAULT NULL::text) RETURNS TABLE(key text, id text, created_at timestamp with time zone)
    LANGUAGE sql STABLE
    AS $_$
WITH candidates AS (
    SELECT
        upload.key AS object_key,
        CASE
            WHEN position($3 IN substring(upload.key FROM length(coalesce($7, $2)) + 1)) > 0
            THEN left(
                upload.key,
                length(coalesce($7, $2))
                    + position($3 IN substring(upload.key FROM length(coalesce($7, $2)) + 1))
                    + length($3) - 1
            )
            ELSE upload.key
        END AS result_key,
        upload.id,
        upload.created_at,
        position($3 IN substring(upload.key FROM length(coalesce($7, $2)) + 1)) > 0 AS is_common_prefix
    FROM storage.s3_multipart_uploads AS upload
    WHERE upload.bucket_id = $1
      AND upload.key COLLATE "C" LIKE $2 || '%'
), filtered AS (
    SELECT candidate.*
    FROM candidates AS candidate
    WHERE $5 = ''
       OR candidate.result_key COLLATE "C" > $5
       OR (
           candidate.result_key COLLATE "C" = $5
           AND NOT candidate.is_common_prefix
           AND $6 <> ''
           -- A completed or aborted marker repeats the remaining same-key uploads.
           AND COALESCE(
               (candidate.created_at, candidate.id COLLATE "C") > (
                   SELECT marker.created_at, marker.id COLLATE "C"
                   FROM storage.s3_multipart_uploads AS marker
                   WHERE marker.bucket_id = $1
                     AND marker.key COLLATE "C" = $5
                     AND marker.id = $6
               ),
               TRUE
           )
       )
), ranked AS (
    SELECT
        filtered.*,
        row_number() OVER (
            PARTITION BY filtered.result_key COLLATE "C"
            ORDER BY filtered.created_at, filtered.id COLLATE "C"
        ) AS prefix_rank
    FROM filtered
)
SELECT ranked.result_key, ranked.id, ranked.created_at
FROM ranked
WHERE NOT ranked.is_common_prefix OR ranked.prefix_rank = 1
ORDER BY ranked.result_key COLLATE "C", ranked.created_at, ranked.id COLLATE "C"
LIMIT $4;
$_$;


ALTER FUNCTION storage.list_multipart_uploads_with_delimiter(bucket_id text, prefix_param text, delimiter_param text, max_keys integer, next_key_token text, next_upload_token text, raw_prefix_param text) OWNER TO supabase_storage_admin;

--
-- Name: list_objects_with_delimiter(text, text, text, integer, text, text, text, text, text, timestamp with time zone, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.list_objects_with_delimiter(_bucket_id text, prefix_param text, delimiter_param text, max_keys integer DEFAULT 100, start_after text DEFAULT ''::text, next_token text DEFAULT ''::text, sort_order text DEFAULT 'asc'::text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text, next_token_archived_at timestamp with time zone DEFAULT NULL::timestamp with time zone, next_token_version text DEFAULT ''::text) RETURNS TABLE(name text, id uuid, metadata jsonb, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $_$
DECLARE
    v_peek_name TEXT;
    v_current RECORD;
    v_common_prefix TEXT;

    -- Configuration
    v_is_asc BOOLEAN;
    v_prefix TEXT;
    v_start TEXT;
    v_start_relative TEXT;
    v_upper_bound TEXT;
    v_file_batch_size INT;
    v_version_filter TEXT;

    -- true when noncurrent_versions can return >1 row per name; keeps them
    -- ordered most-recent-first and lets pagination resume mid-key
    v_multi_row BOOLEAN;
    v_name_order TEXT;
    v_exact_range_predicate TEXT;
    v_strict_range_predicate TEXT;
    v_inclusive_range_predicate TEXT;

    -- Seek state for the current name. archived_at is normalized to JavaScript's
    -- millisecond precision and version breaks ties within the same millisecond.
    -- Current rows use 'infinity'; NULL means no tiebreak has been established.
    v_next_seek TEXT;
    v_next_seek_at TIMESTAMPTZ;
    v_next_seek_version TEXT;
    v_next_seek_strict BOOLEAN := false;
    v_cursor_is_folder BOOLEAN;
    v_count INT := 0;
    v_previous_seek TEXT;
    v_previous_seek_at TIMESTAMPTZ;
    v_previous_seek_version TEXT;
    v_previous_count INT;

    -- Dynamic SQL for batch query only
    v_batch_query TEXT;
    v_batch_query_strict TEXT;
    v_delete_marker_peek_query TEXT;
    v_delete_marker_peek_query_strict TEXT;

BEGIN
    -- ========================================================================
    -- INITIALIZATION
    -- ========================================================================
    v_is_asc := lower(coalesce(sort_order, 'asc')) = 'asc';
    v_prefix := coalesce(prefix_param, '');
    v_start := CASE WHEN coalesce(next_token, '') <> '' THEN next_token ELSE coalesce(start_after, '') END;
    v_file_batch_size := LEAST(GREATEST(max_keys * 2, 100), 1000);
    v_next_seek_at := NULL;
    v_next_seek_version := '';

    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'exclude');
    delete_markers := COALESCE(delete_markers, 'exclude');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'exclude';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'exclude';
    END IF;

    v_multi_row := noncurrent_versions IN ('only', 'include');
    v_name_order := CASE WHEN v_is_asc THEN 'ASC' ELSE 'DESC' END;

    v_version_filter := '';
    IF noncurrent_versions = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NULL';
    ELSIF noncurrent_versions = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NOT NULL';
    END IF;
    IF delete_markers = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND NOT o.is_delete_marker';
    ELSIF delete_markers = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.is_delete_marker';
    END IF;

    -- Calculate upper bound for prefix filtering (bytewise, using COLLATE "C")
    IF v_prefix = '' THEN
        v_upper_bound := NULL;
    ELSE
        v_upper_bound := left(v_prefix, -1) || chr(ascii(right(v_prefix, 1)) + 1);
    END IF;

    -- Keep caller-provided cursors inside the requested prefix range.
    IF v_start <> '' AND v_upper_bound IS NOT NULL THEN
        IF v_is_asc THEN
            IF v_start COLLATE "C" < v_prefix COLLATE "C" THEN
                v_start := '';
            ELSIF v_start COLLATE "C" >= v_upper_bound COLLATE "C" THEN
                RETURN;
            END IF;
        ELSE
            IF v_start COLLATE "C" < v_prefix COLLATE "C" THEN
                RETURN;
            ELSIF v_start COLLATE "C" >= v_upper_bound COLLATE "C" THEN
                v_start := '';
            END IF;
        END IF;
    END IF;

    v_start_relative := substring(v_start FROM length(v_prefix) + 1);

    -- Direction affects only the indexed name range and its ordering. Cursor
    -- state transitions and within-key version ordering stay shared.
    IF v_is_asc THEN
        v_exact_range_predicate := 'TRUE';
        v_strict_range_predicate := 'o.name COLLATE "C" > $2';
        v_inclusive_range_predicate := 'o.name COLLATE "C" >= $2';
        IF v_upper_bound IS NOT NULL THEN
            v_exact_range_predicate := 'o.name COLLATE "C" < $3';
            v_strict_range_predicate := v_strict_range_predicate || ' AND o.name COLLATE "C" < $3';
            v_inclusive_range_predicate := v_inclusive_range_predicate || ' AND o.name COLLATE "C" < $3';
        END IF;
    ELSE
        v_exact_range_predicate := 'TRUE';
        v_strict_range_predicate := 'o.name COLLATE "C" < $2';
        v_inclusive_range_predicate := 'o.name COLLATE "C" < $2';
        IF v_prefix <> '' THEN
            v_exact_range_predicate := 'o.name COLLATE "C" >= $3';
            v_strict_range_predicate := v_strict_range_predicate || ' AND o.name COLLATE "C" >= $3';
            v_inclusive_range_predicate := v_inclusive_range_predicate || ' AND o.name COLLATE "C" >= $3';
        END IF;
    END IF;

    -- Build batch query (dynamic SQL - called infrequently, amortized over many rows)
    -- The multi-row order matches the externally serialized cursor exactly:
    -- archived_at at millisecond precision, then version as the final tiebreak.
    --
    -- When v_multi_row, the seek is a keyset tuple comparison ("name > $2 OR
    -- (name = $2 AND tiebreak)") - Postgres won't split that OR into indexable
    -- form (confirmed even with fully literal values), so as one WHERE clause
    -- it forces a full bucket scan filtered row-by-row. Splitting it into two
    -- independently-indexable branches (exact name match with the tiebreak
    -- filter, vs. strictly-past names) combined with UNION ALL lets each
    -- branch keep name as a real index condition; the outer ORDER BY/LIMIT
    -- re-merges them into the same page the single query used to produce.
    IF v_multi_row THEN
        v_batch_query := format(
            $sql$
            SELECT *
            FROM (
                (
                    SELECT o.name, o.id, o.updated_at, o.created_at,
                           o.last_accessed_at, o.metadata, o.version,
                           o.archived_at, o.is_delete_marker, o.is_versioned
                    FROM storage.objects o
                    WHERE o.bucket_id = $1
                      AND o.name COLLATE "C" = $2
                      AND %s
                      AND NOT $7::boolean
                      AND (
                          $5::timestamptz IS NULL
                          OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < $5
                          OR (
                              COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = $5
                              AND COALESCE(o.version, '') > $6
                          )
                      )
                      %s
                    ORDER BY
                        COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC,
                        COALESCE(o.version, '') ASC
                    LIMIT $4
                )
                UNION ALL
                (
                    SELECT o.name, o.id, o.updated_at, o.created_at,
                           o.last_accessed_at, o.metadata, o.version,
                           o.archived_at, o.is_delete_marker, o.is_versioned
                    FROM storage.objects o
                    WHERE o.bucket_id = $1
                      AND %s
                      %s
                    ORDER BY
                        o.name COLLATE "C" %s,
                        COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC,
                        COALESCE(o.version, '') ASC
                    LIMIT $4
                )
            ) sub
            ORDER BY
                sub.name COLLATE "C" %s,
                COALESCE(date_trunc('milliseconds', sub.archived_at), 'infinity'::timestamptz) DESC,
                COALESCE(sub.version, '') ASC
            LIMIT $4
            $sql$,
            v_exact_range_predicate,
            v_version_filter,
            v_strict_range_predicate,
            v_version_filter,
            v_name_order,
            v_name_order
        );
    ELSE
        v_batch_query := format(
            $sql$
            SELECT o.name, o.id, o.updated_at, o.created_at,
                   o.last_accessed_at, o.metadata, o.version,
                   o.archived_at, o.is_delete_marker, o.is_versioned
            FROM storage.objects o
            WHERE o.bucket_id = $1
              AND %s
              %s
            ORDER BY o.name COLLATE "C" %s, o.archived_at DESC
            LIMIT $4
            $sql$,
            v_inclusive_range_predicate,
            v_version_filter,
            v_name_order
        );

        -- Strict counterpart of the query above: used once the single-row
        -- ASC batch advance (below) has left v_next_seek pointing at the
        -- last row already emitted, so an inclusive predicate would
        -- re-match it forever. Only single-row mode ever sets strict mode,
        -- so this variant is never needed when v_multi_row.
        v_batch_query_strict := format(
            $sql$
            SELECT o.name, o.id, o.updated_at, o.created_at,
                   o.last_accessed_at, o.metadata, o.version,
                   o.archived_at, o.is_delete_marker, o.is_versioned
            FROM storage.objects o
            WHERE o.bucket_id = $1
              AND %s
              %s
            ORDER BY o.name COLLATE "C" %s, o.archived_at DESC
            LIMIT $4
            $sql$,
            v_strict_range_predicate,
            v_version_filter,
            v_name_order
        );
    END IF;

    -- The static peek predicates cannot use the partial delete-marker index
    -- once PL/pgSQL switches to a generic plan because whether
    -- is_delete_marker is required remains parameter-dependent. Reuse the
    -- already-specialized batch query with a one-row limit for this sparse
    -- filter so the plan sees a literal `o.is_delete_marker` predicate.
    IF delete_markers = 'only' THEN
        v_delete_marker_peek_query :=
            'SELECT marker_page.name FROM (' || v_batch_query || ') marker_page LIMIT 1';
        IF NOT v_multi_row THEN
            v_delete_marker_peek_query_strict :=
                'SELECT marker_page.name FROM (' || v_batch_query_strict || ') marker_page LIMIT 1';
        END IF;
    END IF;

    -- ========================================================================
    -- SEEK INITIALIZATION: Determine starting position
    -- ========================================================================
    IF v_start = '' THEN
        IF v_is_asc THEN
            v_next_seek := v_prefix;
        ELSE
            -- DESC without cursor performs one specialized initial seek so
            -- partial current-version and delete-marker indexes remain available.
            EXECUTE format(
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1%s%s ORDER BY o.name COLLATE "C" DESC LIMIT 1',
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND o.name COLLATE "C" >= $2 AND o.name COLLATE "C" < $3'
                    ELSE ''
                END,
                v_version_filter
            )
            INTO v_next_seek
            USING _bucket_id, v_prefix, v_upper_bound;

            IF v_next_seek IS NOT NULL THEN
                v_next_seek := v_next_seek || delimiter_param;
            ELSE
                RETURN;
            END IF;
        END IF;
    ELSE
        -- Folder continuation tokens retain their trailing delimiter. A
        -- delimiter-less startAfter is always a literal key boundary.
        v_cursor_is_folder := delimiter_param <> ''
            AND v_start_relative <> ''
            AND right(v_start_relative, length(delimiter_param)) = delimiter_param;

        IF v_cursor_is_folder THEN
            v_next_seek := CASE
                WHEN right(v_start, length(delimiter_param)) = delimiter_param
                    THEN v_start
                ELSE v_start || delimiter_param
            END;
            IF v_is_asc THEN
                v_next_seek := left(v_next_seek, -1)
                    || chr(ascii(right(v_next_seek, 1)) + 1);
            END IF;
            v_next_seek_strict := NOT v_is_asc;
        ELSE
            -- leaf object: when v_multi_row, stay on v_start with the
            -- caller-supplied tiebreak so a page boundary mid-key resumes
            -- that key's remaining rows instead of skipping them. Truncate
            -- to milliseconds like every other v_next_seek_at assignment -
            -- harmless today since object.ts's cursor always round-trips
            -- through JS Date first, but this shouldn't rely on that.
            IF v_multi_row THEN
                v_next_seek := v_start;
                v_next_seek_at := date_trunc('milliseconds', next_token_archived_at);
                v_next_seek_version := coalesce(next_token_version, '');
                v_next_seek_strict := coalesce(next_token, '') = '';
            ELSIF v_is_asc THEN
                v_next_seek := v_start;
                v_next_seek_strict := true;
            ELSE
                v_next_seek := v_start;
            END IF;
        END IF;
    END IF;

    -- ========================================================================
    -- MAIN LOOP: Hybrid peek-then-batch algorithm
    -- Uses STATIC SQL for peek (hot path) and DYNAMIC SQL for batch
    -- ========================================================================
    LOOP
        EXIT WHEN v_count >= max_keys;

        v_previous_seek := v_next_seek;
        v_previous_seek_at := v_next_seek_at;
        v_previous_seek_version := v_next_seek_version;
        v_previous_count := v_count;

        -- STEP 1: PEEK using STATIC SQL (plan cached, very fast)
        -- v_multi_row is branched here (rather than folded into the WHERE
        -- clause as a bound parameter) so each concrete query keeps an
        -- unconditional seek predicate - once PL/pgSQL switches to its
        -- cached generic plan (after 5 calls), a parameter-gated
        -- "(NOT v_multi_row AND name >= $x) OR (v_multi_row AND ...)"
        -- predicate stops the planner from using name as an index
        -- condition at all, degrading every subsequent peek to a full
        -- index scan filtered row-by-row instead of a bounded range scan.
        -- v_multi_row's seek predicate is a keyset tuple comparison
        -- ("name > x OR (name = x AND tiebreak)") - Postgres does not
        -- split this OR into indexable form even with fully literal
        -- values, so it falls back to a full scan filtered row-by-row.
        -- Splitting it into two independently-indexable branches (exact
        -- name match with the tiebreak filter, vs. strictly-past name)
        -- combined with UNION ALL lets each branch keep name as a real
        -- index condition; the outer ORDER BY/LIMIT picks whichever of
        -- the (at most 2) rows sorts first.
        IF delete_markers = 'only' THEN
            EXECUTE CASE WHEN v_next_seek_strict AND NOT v_multi_row
                THEN v_delete_marker_peek_query_strict
                ELSE v_delete_marker_peek_query
            END
                INTO v_peek_name
                USING _bucket_id, v_next_seek,
                    CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix) ELSE v_prefix END,
                    1, v_next_seek_at, v_next_seek_version, v_next_seek_strict;
        ELSIF v_multi_row THEN
            IF v_is_asc THEN
                IF v_upper_bound IS NOT NULL THEN
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND o.name COLLATE "C" < v_upper_bound
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" > v_next_seek AND o.name COLLATE "C" < v_upper_bound
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" ASC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" ASC LIMIT 1;
                ELSE
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" > v_next_seek
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" ASC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" ASC LIMIT 1;
                END IF;
            ELSE
                IF v_upper_bound IS NOT NULL THEN
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND o.name COLLATE "C" >= v_prefix
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" < v_next_seek AND o.name COLLATE "C" >= v_prefix
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" DESC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" DESC LIMIT 1;
                ELSE
                    SELECT sub.name INTO v_peek_name FROM (
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" = v_next_seek
                           AND NOT v_next_seek_strict
                           AND (v_next_seek_at IS NULL
                                OR COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) < v_next_seek_at
                                OR (COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) = v_next_seek_at
                                    AND COALESCE(o.version, '') > v_next_seek_version))
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY COALESCE(date_trunc('milliseconds', o.archived_at), 'infinity'::timestamptz) DESC, COALESCE(o.version, '') ASC LIMIT 1)
                        UNION ALL
                        (SELECT o.name FROM storage.objects o
                         WHERE o.bucket_id = _bucket_id AND o.name COLLATE "C" < v_next_seek
                           AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                           AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                           AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                           AND (delete_markers != 'only' OR o.is_delete_marker)
                         ORDER BY o.name COLLATE "C" DESC LIMIT 1)
                    ) sub ORDER BY sub.name COLLATE "C" DESC LIMIT 1;
                END IF;
            END IF;
        ELSE
            -- Single-row mode is always noncurrent_versions='exclude'. Keep
            -- this predicate literal so generic plans use the current index.
            IF v_is_asc THEN
                IF v_next_seek_strict AND v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" > v_next_seek
                      AND o.name COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                ELSIF v_next_seek_strict THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" > v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                ELSIF v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" >= v_next_seek
                      AND o.name COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                ELSE
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" >= v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" ASC LIMIT 1;
                END IF;
            ELSE
                IF v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" < v_next_seek
                      AND o.name COLLATE "C" >= v_prefix
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" DESC LIMIT 1;
                ELSE
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = _bucket_id
                      AND o.name COLLATE "C" < v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                      AND (delete_markers != 'only' OR o.is_delete_marker)
                    ORDER BY o.name COLLATE "C" DESC LIMIT 1;
                END IF;
            END IF;
        END IF;

        EXIT WHEN v_peek_name IS NULL;

        -- STEP 2: Check if this is a FOLDER or FILE
        v_common_prefix := storage.get_common_prefix(v_peek_name, v_prefix, delimiter_param);

        IF v_common_prefix IS NOT NULL THEN
            -- FOLDER: Emit and skip to next folder (no heap access needed)
            name := v_common_prefix;
            id := NULL;
            updated_at := NULL;
            created_at := NULL;
            last_accessed_at := NULL;
            metadata := NULL;
            version := NULL;
            archived_at := NULL;
            is_delete_marker := NULL;
            is_versioned := NULL;
            RETURN NEXT;
            v_count := v_count + 1;

            -- Advance seek past the folder range
            IF v_is_asc THEN
                v_next_seek := left(v_common_prefix, -1)
                    || chr(ascii(right(v_common_prefix, 1)) + 1);
            ELSE
                v_next_seek := v_common_prefix;
            END IF;
            v_next_seek_at := NULL;
            v_next_seek_version := '';
            v_next_seek_strict := NOT v_is_asc;
        ELSE
            -- FILE: Batch fetch using DYNAMIC SQL (overhead amortized over many rows)
            -- For ASC: upper_bound is the exclusive upper limit (< condition)
            -- For DESC: prefix is the inclusive lower limit (>= condition)
            FOR v_current IN EXECUTE CASE WHEN v_next_seek_strict AND NOT v_multi_row THEN v_batch_query_strict ELSE v_batch_query END
                USING _bucket_id, v_next_seek,
                CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix) ELSE v_prefix END, v_file_batch_size, v_next_seek_at, v_next_seek_version,
                v_next_seek_strict
            LOOP
                v_common_prefix := storage.get_common_prefix(v_current.name, v_prefix, delimiter_param);

                IF v_common_prefix IS NOT NULL THEN
                    -- Hit a folder: exit batch, let peek handle it. Reset
                    -- strict mode too it may have been set by an earlier
                    -- row in this same batch (see the single-row ASC advance
                    -- below), and v_next_seek here is the folder-triggering
                    -- row's own name, which the next peek must find inclusively.
                    v_next_seek := CASE
                        WHEN v_is_asc THEN v_current.name
                        ELSE v_current.name || delimiter_param
                    END;
                    v_next_seek_at := NULL;
                    v_next_seek_version := '';
                    v_next_seek_strict := false;
                    EXIT;
                END IF;

                -- Emit file
                name := v_current.name;
                id := v_current.id;
                updated_at := v_current.updated_at;
                created_at := v_current.created_at;
                last_accessed_at := v_current.last_accessed_at;
                metadata := v_current.metadata;
                version := v_current.version;
                archived_at := v_current.archived_at;
                is_delete_marker := v_current.is_delete_marker;
                is_versioned := v_current.is_versioned;
                RETURN NEXT;
                v_count := v_count + 1;

                -- when v_multi_row, stay on this name and record its
                -- archived_at as the new tiebreak so remaining rows for the
                -- same key are picked up before moving to the next name
                IF v_multi_row THEN
                    v_next_seek := v_current.name;
                    v_next_seek_at := COALESCE(date_trunc('milliseconds', v_current.archived_at), 'infinity'::timestamptz);
                    v_next_seek_version := COALESCE(v_current.version, '');
                    v_next_seek_strict := false;
                ELSIF v_is_asc THEN
                    -- Appending the delimiter as a fake lexical successor
                    -- would skip a real key like `name || '!'` (or any
                    -- character sorting below the delimiter), which sorts
                    -- between `name` and `name || delimiter`. Track the real
                    -- name and mark the next comparison strict instead.
                    v_next_seek := v_current.name;
                    v_next_seek_strict := true;
                ELSE
                    v_next_seek := v_current.name;
                END IF;

                EXIT WHEN v_count >= max_keys;
            END LOOP;
        END IF;

        IF v_count = v_previous_count
           AND v_next_seek IS NOT DISTINCT FROM v_previous_seek
           AND v_next_seek_at IS NOT DISTINCT FROM v_previous_seek_at
           AND v_next_seek_version IS NOT DISTINCT FROM v_previous_seek_version THEN
            RAISE EXCEPTION 'storage.list_objects_with_delimiter made no progress at seek (%, %, %)',
                v_next_seek, v_next_seek_at, v_next_seek_version;
        END IF;
    END LOOP;
END;
$_$;


ALTER FUNCTION storage.list_objects_with_delimiter(_bucket_id text, prefix_param text, delimiter_param text, max_keys integer, start_after text, next_token text, sort_order text, noncurrent_versions text, delete_markers text, next_token_archived_at timestamp with time zone, next_token_version text) OWNER TO supabase_storage_admin;

--
-- Name: operation(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.operation() RETURNS text
    LANGUAGE plpgsql STABLE
    AS $$
BEGIN
    RETURN current_setting('storage.operation', true);
END;
$$;


ALTER FUNCTION storage.operation() OWNER TO supabase_storage_admin;

--
-- Name: protect_active_lifecycle_states(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.protect_active_lifecycle_states() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM storage.bucket_lifecycle_states
        WHERE bucket_id = OLD.id
          AND NOT (
              continuation IS NULL
              OR (continuation @> '{"continuationVersion": 1}' AND continuation #> '{batch,inFlight}' IS NULL)
          )
    ) THEN
        RAISE EXCEPTION 'update or delete on table "buckets" violates foreign key constraint "bucket_lifecycle_states_bucket_id_fkey" on table "bucket_lifecycle_states"'
            USING ERRCODE = 'foreign_key_violation',
                  DETAIL = format('Key (id)=(%s) is still referenced from table "bucket_lifecycle_states".', OLD.id),
                  SCHEMA = 'storage',
                  TABLE = 'bucket_lifecycle_states',
                  CONSTRAINT = 'bucket_lifecycle_states_bucket_id_fkey';
    END IF;
    RETURN OLD;
END;
$$;


ALTER FUNCTION storage.protect_active_lifecycle_states() OWNER TO supabase_storage_admin;

--
-- Name: protect_bucket_control_columns(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.protect_bucket_control_columns() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE
  configuration_changed boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.lifecycle_configuration IS NOT NULL
       OR NEW.lifecycle_configuration_generation IS NOT NULL THEN
      IF NOT pg_has_role(current_user, TG_ARGV[0], 'MEMBER') THEN
        RAISE EXCEPTION 'only members of the configured storage service role may insert lifecycle policy state'
          USING ERRCODE = '42501',
                HINT = format(
                  'Insert with both lifecycle columns NULL and configure lifecycle through the Storage API afterward, or insert as a member of %I.',
                  TG_ARGV[0]
                );
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  configuration_changed =
    OLD.lifecycle_configuration IS DISTINCT FROM NEW.lifecycle_configuration
    OR OLD.lifecycle_configuration_generation IS DISTINCT FROM NEW.lifecycle_configuration_generation;

  IF NOT configuration_changed THEN
    RETURN NEW;
  END IF;

  IF NEW.type IS DISTINCT FROM 'STANDARD' THEN
    RAISE EXCEPTION 'bucket versioning and lifecycle controls require a Standard bucket'
      USING ERRCODE = '0A000';
  END IF;

  IF NEW.lifecycle_configuration IS NULL
     AND NEW.lifecycle_configuration_generation IS NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.lifecycle_configuration IS NULL
     OR NEW.lifecycle_configuration_generation IS NULL
     OR OLD.lifecycle_configuration IS NOT DISTINCT FROM NEW.lifecycle_configuration
     OR OLD.lifecycle_configuration_generation IS NOT DISTINCT FROM NEW.lifecycle_configuration_generation THEN
    RAISE EXCEPTION 'a changed lifecycle policy requires a new non-null generation'
      USING ERRCODE = '22023';
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION storage.protect_bucket_control_columns() OWNER TO supabase_storage_admin;

--
-- Name: protect_delete(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.protect_delete() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Check if storage.allow_delete_query is set to 'true'
    IF COALESCE(current_setting('storage.allow_delete_query', true), 'false') != 'true' THEN
        RAISE EXCEPTION 'Direct deletion from storage tables is not allowed. Use the Storage API instead.'
            USING HINT = 'This prevents accidental data loss from orphaned objects.',
                  ERRCODE = '42501';
    END IF;
    RETURN NULL;
END;
$$;


ALTER FUNCTION storage.protect_delete() OWNER TO supabase_storage_admin;

--
-- Name: reconcile_lifecycle_state(text, boolean); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE
    bucket storage.buckets%ROWTYPE;
    active boolean;
    idle boolean;
    state_generation uuid;
BEGIN
    SELECT * INTO bucket FROM storage.buckets WHERE id = target_bucket_id FOR NO KEY UPDATE;
    IF NOT FOUND THEN
        RETURN;
    END IF;

    SELECT continuation IS NULL OR (
               continuation @> '{"continuationVersion": 1}'
               AND continuation #> '{batch,inFlight}' IS NULL
           ), generation
    INTO idle, state_generation
    FROM storage.bucket_lifecycle_states
    WHERE bucket_id = target_bucket_id
    FOR UPDATE;

    IF bucket.lifecycle_configuration IS NULL THEN
        DELETE FROM storage.bucket_lifecycle_states
        WHERE bucket_id = target_bucket_id
          AND idle IS TRUE;

        UPDATE storage.bucket_lifecycle_states
        SET next_run_at = clock_timestamp(), updated_at = clock_timestamp()
        WHERE bucket_id = target_bucket_id
          AND idle IS NOT TRUE;
        RETURN;
    END IF;

    active := bucket.versioning_status <> 'DISABLED'
        AND bucket.lifecycle_configuration @> '{"rules":[{"status":"Enabled"}]}'::jsonb;

    -- The state row records the generation it was reconciled with so callers need not detect
    -- policy changes. Rows without a recorded generation keep their work.
    policy_changed := policy_changed OR (
        state_generation IS NOT NULL AND state_generation <> bucket.lifecycle_configuration_generation
    );

    INSERT INTO storage.bucket_lifecycle_states AS state (bucket_id, generation, next_run_at)
    VALUES (bucket.id, bucket.lifecycle_configuration_generation, CASE WHEN active THEN clock_timestamp() END)
    ON CONFLICT (bucket_id) DO UPDATE
    SET next_run_at = CASE
            WHEN policy_changed THEN
                CASE WHEN active OR idle IS NOT TRUE THEN clock_timestamp() END
            ELSE EXCLUDED.next_run_at
        END,
        generation = EXCLUDED.generation,
        claim_id = CASE WHEN policy_changed AND idle IS TRUE
                        THEN NULL ELSE state.claim_id END,
        claim_until = CASE WHEN policy_changed AND idle IS TRUE
                           THEN NULL ELSE state.claim_until END,
        continuation = CASE WHEN policy_changed AND idle IS TRUE
                            THEN NULL ELSE state.continuation END,
        failure_count = CASE WHEN policy_changed AND idle IS TRUE
                             THEN 0 ELSE state.failure_count END,
        last_error = CASE WHEN policy_changed AND idle IS TRUE
                          THEN NULL ELSE state.last_error END,
        updated_at = clock_timestamp()
    WHERE policy_changed OR (state.next_run_at IS NULL AND EXCLUDED.next_run_at IS NOT NULL);
END;
$$;


ALTER FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) OWNER TO supabase_storage_admin;

--
-- Name: search(text, text, integer, integer, integer, text, text, text, text, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.search(prefix text, bucketname text, limits integer DEFAULT 100, levels integer DEFAULT 1, offsets integer DEFAULT 0, search text DEFAULT ''::text, sortcolumn text DEFAULT 'name'::text, sortorder text DEFAULT 'asc'::text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text) RETURNS TABLE(name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $_$
DECLARE
    v_peek_name TEXT;
    v_current RECORD;
    v_common_prefix TEXT;
    v_delimiter CONSTANT TEXT := '/';

    -- Configuration
    v_limit INT;
    v_prefix TEXT;
    v_prefix_lower TEXT;
    v_prefix_len INT;
    v_prefix_start INT;
    v_combined_levels INT;
    v_is_asc BOOLEAN;
    v_order_by TEXT;
    v_sort_order TEXT;
    v_upper_bound TEXT;
    v_file_batch_size INT;
    v_version_filter TEXT;
    v_multi_row BOOLEAN;

    -- Dynamic SQL for batch query only
    v_batch_query TEXT;
    v_delete_marker_peek_query TEXT;
    v_delete_marker_peek_query_strict TEXT;

    -- Seek state
    v_next_seek TEXT;
    v_next_seek_at TIMESTAMPTZ;
    v_next_seek_version TEXT;
    v_next_seek_strict BOOLEAN := false;
    v_count INT := 0;
    v_skipped INT := 0;
    v_previous_seek TEXT;
    v_previous_seek_at TIMESTAMPTZ;
    v_previous_seek_version TEXT;
    v_previous_count INT;
    v_previous_skipped INT;
BEGIN
    -- ========================================================================
    -- INITIALIZATION
    -- ========================================================================
    v_limit := LEAST(coalesce(limits, 100), 1500);
    v_prefix := coalesce(prefix, '') || coalesce(search, '');
    v_prefix_lower := lower(v_prefix);
    v_prefix_len := length(coalesce(prefix, ''));
    v_prefix_start := coalesce(array_length(string_to_array(coalesce(prefix, ''), v_delimiter), 1), 1);
    v_combined_levels := coalesce(array_length(string_to_array(v_prefix, v_delimiter), 1), 1);
    v_is_asc := lower(coalesce(sortorder, 'asc')) = 'asc';
    v_file_batch_size := LEAST(GREATEST(v_limit * 2, 100), 1000);
    v_next_seek_at := NULL;
    v_next_seek_version := '';

    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'exclude');
    delete_markers := COALESCE(delete_markers, 'exclude');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'exclude';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'exclude';
    END IF;

    v_multi_row := noncurrent_versions IN ('only', 'include');

    v_version_filter := '';
    IF noncurrent_versions = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NULL';
    ELSIF noncurrent_versions = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.archived_at IS NOT NULL';
    END IF;
    IF delete_markers = 'exclude' THEN
        v_version_filter := v_version_filter || ' AND NOT o.is_delete_marker';
    ELSIF delete_markers = 'only' THEN
        v_version_filter := v_version_filter || ' AND o.is_delete_marker';
    END IF;

    -- Validate sort column
    CASE lower(coalesce(sortcolumn, 'name'))
        WHEN 'name' THEN v_order_by := 'name';
        WHEN 'updated_at' THEN v_order_by := 'updated_at';
        WHEN 'created_at' THEN v_order_by := 'created_at';
        WHEN 'last_accessed_at' THEN v_order_by := 'last_accessed_at';
        ELSE v_order_by := 'name';
    END CASE;

    v_sort_order := CASE WHEN v_is_asc THEN 'asc' ELSE 'desc' END;

    -- ========================================================================
    -- NON-NAME SORTING: Use path_tokens approach
    -- ========================================================================
    IF v_order_by != 'name' THEN
        RETURN QUERY EXECUTE format(
            $sql$
            WITH folders AS (
                SELECT array_to_string(path_tokens[$1:$2], '/') AS folder
                FROM storage.objects
                WHERE objects.name ILIKE $3 || '%%'
                  AND bucket_id = $4
                  AND array_length(objects.path_tokens, 1) <> $2
                  AND ($7 != 'exclude' OR objects.archived_at IS NULL)
                  AND ($7 != 'only' OR objects.archived_at IS NOT NULL)
                  AND ($8 != 'exclude' OR NOT objects.is_delete_marker)
                  AND ($8 != 'only' OR objects.is_delete_marker)
                GROUP BY folder
                ORDER BY folder %s
            )
            (SELECT folder AS "name",
                   NULL::uuid AS id,
                   NULL::timestamptz AS updated_at,
                   NULL::timestamptz AS created_at,
                   NULL::timestamptz AS last_accessed_at,
                   NULL::jsonb AS metadata,
                   NULL::text AS version,
                   NULL::timestamptz AS archived_at,
                   NULL::boolean AS is_delete_marker,
                   NULL::boolean AS is_versioned FROM folders)
            UNION ALL
            (SELECT array_to_string(path_tokens[$1:$2], '/') AS "name",
                   id, updated_at, created_at, last_accessed_at, metadata,
                   version, archived_at, is_delete_marker, is_versioned
             FROM storage.objects
             WHERE objects.name ILIKE $3 || '%%'
               AND bucket_id = $4
               AND array_length(objects.path_tokens, 1) = $2
               AND ($7 != 'exclude' OR objects.archived_at IS NULL)
               AND ($7 != 'only' OR objects.archived_at IS NOT NULL)
               AND ($8 != 'exclude' OR NOT objects.is_delete_marker)
               AND ($8 != 'only' OR objects.is_delete_marker)
             -- name, then version, as tiebreaks so two versions of the same
             -- key tying on the sort column still sort deterministically
             ORDER BY %I %s, name COLLATE "C" %s, COALESCE(version, '') %s)
            LIMIT $5 OFFSET $6
            $sql$, v_sort_order, v_order_by, v_sort_order, v_sort_order, v_sort_order
        ) USING v_prefix_start, v_combined_levels, v_prefix, bucketname, v_limit, offsets, noncurrent_versions, delete_markers;
        RETURN;
    END IF;

    -- ========================================================================
    -- NAME SORTING: Hybrid skip-scan with batch optimization
    -- ========================================================================

    -- Calculate upper bound for prefix filtering
    IF v_prefix_lower = '' THEN
        v_upper_bound := NULL;
    ELSIF right(v_prefix_lower, 1) = v_delimiter THEN
        v_upper_bound := left(v_prefix_lower, -1) || chr(ascii(v_delimiter) + 1);
    ELSE
        v_upper_bound := left(v_prefix_lower, -1) || chr(ascii(right(v_prefix_lower, 1)) + 1);
    END IF;

    -- Build a resume-safe batch query. The exact-name branch returns remaining
    -- versions after the current (archived_at, version) boundary; the strict
    -- name branch returns subsequent keys. UNION ALL keeps both predicates
    -- independently indexable.
    IF v_is_asc THEN
        IF v_upper_bound IS NOT NULL THEN
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" > $2 AND lower(o.name) COLLATE "C" < $3' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" ASC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        ELSE
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" > $2' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" ASC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        END IF;
    ELSE
        IF v_upper_bound IS NOT NULL THEN
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" < $2 AND lower(o.name) COLLATE "C" >= $3' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" DESC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" DESC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        ELSE
            v_batch_query := 'SELECT * FROM (' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" = $2 AND ($5::timestamptz IS NULL OR COALESCE(o.archived_at, ''infinity''::timestamptz) < $5 OR (COALESCE(o.archived_at, ''infinity''::timestamptz) = $5 AND COALESCE(o.version, '''') > $6))' ||
                v_version_filter || ' ORDER BY COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4) UNION ALL ' ||
                '(SELECT o.name, o.id, o.updated_at, o.created_at, o.last_accessed_at, o.metadata, o.version, o.archived_at, o.is_delete_marker, o.is_versioned FROM storage.objects o ' ||
                'WHERE o.bucket_id = $1 AND lower(o.name) COLLATE "C" < $2' || v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" DESC, COALESCE(o.archived_at, ''infinity''::timestamptz) DESC, COALESCE(o.version, '''') ASC LIMIT $4)' ||
                ') sub ORDER BY lower(sub.name) COLLATE "C" DESC, COALESCE(sub.archived_at, ''infinity''::timestamptz) DESC, COALESCE(sub.version, '''') ASC LIMIT $4';
        END IF;
    END IF;

    -- Keep the delete-marker predicate literal so the cached generic
    -- plan can use idx_objects_delete_markers during the main-loop peek.
    IF delete_markers = 'only' THEN
        IF v_multi_row THEN
            v_delete_marker_peek_query :=
                'SELECT marker_page.name FROM (' || v_batch_query || ') marker_page LIMIT 1';
        ELSIF v_is_asc THEN
            -- Two separate literal query strings, not one gated by a bound
            -- boolean: folding "$n AND op1 OR NOT $n AND op2" into a single
            -- query defeats the generic plan's ability to push either
            -- comparison into the index. Branching in PL/pgSQL control flow
            -- instead keeps each query's index condition intact.
            v_delete_marker_peek_query :=
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1 ' ||
                'AND lower(o.name) COLLATE "C" >= $2' ||
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND lower(o.name) COLLATE "C" < $3'
                    ELSE ''
                END ||
                v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1';
            -- Strict variant: used once the single-row ASC batch advance
            -- (below) has left v_next_seek pointing at the last row already
            -- emitted, so a plain >= would re-match it forever.
            v_delete_marker_peek_query_strict :=
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1 ' ||
                'AND lower(o.name) COLLATE "C" > $2' ||
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND lower(o.name) COLLATE "C" < $3'
                    ELSE ''
                END ||
                v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1';
        ELSE
            v_delete_marker_peek_query :=
                'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1 ' ||
                'AND lower(o.name) COLLATE "C" < $2' ||
                CASE WHEN v_upper_bound IS NOT NULL
                    THEN ' AND lower(o.name) COLLATE "C" >= $3'
                    ELSE ''
                END ||
                v_version_filter ||
                ' ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1';
        END IF;
    END IF;

    -- Initialize seek position
    IF v_is_asc THEN
        v_next_seek := v_prefix_lower;
    ELSE
        -- DESC performs one specialized initial seek so partial current-version
        -- and delete-marker indexes remain available.
        EXECUTE format(
            'SELECT o.name FROM storage.objects o WHERE o.bucket_id = $1%s%s ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1',
            CASE WHEN v_upper_bound IS NOT NULL
                THEN ' AND lower(o.name) COLLATE "C" >= $2 AND lower(o.name) COLLATE "C" < $3'
                ELSE ''
            END,
            v_version_filter
        )
        INTO v_peek_name
        USING bucketname, v_prefix_lower, v_upper_bound;

        IF v_peek_name IS NOT NULL THEN
            v_next_seek := lower(v_peek_name) || v_delimiter;
        ELSE
            RETURN;
        END IF;
    END IF;

    -- ========================================================================
    -- MAIN LOOP: Hybrid peek-then-batch algorithm
    -- Uses STATIC SQL for peek (hot path) and DYNAMIC SQL for batch and
    -- the delete-marker-only path
    -- ========================================================================
    LOOP
        EXIT WHEN v_count >= v_limit;

        v_previous_seek := v_next_seek;
        v_previous_seek_at := v_next_seek_at;
        v_previous_seek_version := v_next_seek_version;
        v_previous_count := v_count;
        v_previous_skipped := v_skipped;

        -- STEP 1: PEEK
        v_peek_name := NULL;
        IF delete_markers = 'only' THEN
            EXECUTE CASE WHEN v_next_seek_strict
                THEN v_delete_marker_peek_query_strict
                ELSE v_delete_marker_peek_query
            END
                INTO v_peek_name
                USING bucketname, v_next_seek,
                    CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix_lower) ELSE v_prefix_lower END,
                    1, v_next_seek_at, v_next_seek_version;
        ELSIF v_multi_row AND v_next_seek_at IS NOT NULL THEN
            SELECT o.name INTO v_peek_name
            FROM storage.objects o
            WHERE o.bucket_id = bucketname
              AND lower(o.name) COLLATE "C" = v_next_seek
              AND (COALESCE(o.archived_at, 'infinity'::timestamptz) < v_next_seek_at
                   OR (COALESCE(o.archived_at, 'infinity'::timestamptz) = v_next_seek_at
                       AND COALESCE(o.version, '') > v_next_seek_version))
              AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
              AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
              AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
              AND (delete_markers != 'only' OR o.is_delete_marker)
            ORDER BY COALESCE(o.archived_at, 'infinity'::timestamptz) DESC,
                     COALESCE(o.version, '') ASC
            LIMIT 1;

            -- The current key is exhausted. Clear its version boundary and
            -- make the following ASC name peek strict. Appending '/' is not a
            -- valid lexical successor because keys ending in characters such
            -- as '!' sort between the exhausted name and name || '/'.
            IF v_peek_name IS NULL THEN
                IF v_is_asc THEN
                    v_next_seek_strict := true;
                END IF;
                v_next_seek_at := NULL;
                v_next_seek_version := '';
            END IF;
        END IF;

        -- Single-row mode is always noncurrent_versions='exclude'. Keep the
        -- current-row predicate literal so generic plans use the current index.
        IF delete_markers != 'only' AND v_peek_name IS NULL AND NOT v_multi_row THEN
            IF v_is_asc THEN
                IF v_next_seek_strict AND v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                ELSIF v_next_seek_strict THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                ELSIF v_upper_bound IS NOT NULL THEN
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                ELSE
                    SELECT o.name INTO v_peek_name FROM storage.objects o
                    WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek
                      AND o.archived_at IS NULL
                      AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                    ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
                END IF;
            ELSIF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek AND lower(o.name) COLLATE "C" >= v_prefix_lower
                  AND o.archived_at IS NULL
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek
                  AND o.archived_at IS NULL
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            END IF;
        ELSIF delete_markers != 'only' AND v_peek_name IS NULL AND v_is_asc THEN
            IF v_next_seek_strict AND v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            ELSIF v_next_seek_strict THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" > v_next_seek
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            ELSIF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek AND lower(o.name) COLLATE "C" < v_upper_bound
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" >= v_next_seek
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" ASC LIMIT 1;
            END IF;
        ELSIF delete_markers != 'only' AND v_peek_name IS NULL THEN
            IF v_upper_bound IS NOT NULL THEN
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek AND lower(o.name) COLLATE "C" >= v_prefix_lower
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            ELSE
                SELECT o.name INTO v_peek_name FROM storage.objects o
                WHERE o.bucket_id = bucketname AND lower(o.name) COLLATE "C" < v_next_seek
                  AND (noncurrent_versions != 'exclude' OR o.archived_at IS NULL)
                  AND (noncurrent_versions != 'only' OR o.archived_at IS NOT NULL)
                  AND (delete_markers != 'exclude' OR NOT o.is_delete_marker)
                  AND (delete_markers != 'only' OR o.is_delete_marker)
                ORDER BY lower(o.name) COLLATE "C" DESC LIMIT 1;
            END IF;
        END IF;

        EXIT WHEN v_peek_name IS NULL;

        -- If the peek landed on a different key than we were tracking, any
        -- version boundary belongs to the OLD key and must not leak into the
        -- new one - e.g. the deleteMarkers='only' peek doesn't know or care
        -- whether it's continuing the same key or jumping to a new one, so
        -- it never clears these itself.
        IF lower(v_peek_name) IS DISTINCT FROM v_next_seek THEN
            v_next_seek_at := NULL;
            v_next_seek_version := '';
        END IF;

        -- The peek is authoritative for the next key to process. This is
        -- especially important after exhausting a multi-version key: the
        -- version boundary has been cleared, so executing the batch against
        -- a stale v_next_seek would replay every version of that old key.
        v_next_seek := lower(v_peek_name);
        v_next_seek_strict := false;

        -- STEP 2: Check if this is a FOLDER or FILE
        v_common_prefix := storage.get_common_prefix(lower(v_peek_name), v_prefix_lower, v_delimiter);

        IF v_common_prefix IS NOT NULL THEN
            -- FOLDER: Handle offset, emit if needed, skip to next folder
            IF v_skipped < offsets THEN
                v_skipped := v_skipped + 1;
            ELSE
                name := substring(rtrim(storage.get_common_prefix(v_peek_name, v_prefix, v_delimiter), v_delimiter) from v_prefix_len + 1);
                id := NULL;
                updated_at := NULL;
                created_at := NULL;
                last_accessed_at := NULL;
                metadata := NULL;
                version := NULL;
                archived_at := NULL;
                is_delete_marker := NULL;
                is_versioned := NULL;
                RETURN NEXT;
                v_count := v_count + 1;
            END IF;

            -- Advance seek past the folder range
            IF v_is_asc THEN
                v_next_seek := lower(left(v_common_prefix, -1)) || chr(ascii(v_delimiter) + 1);
            ELSE
                v_next_seek := lower(v_common_prefix);
            END IF;
            v_next_seek_at := NULL;
            v_next_seek_version := '';
        ELSE
            -- FILE: Batch fetch using DYNAMIC SQL (overhead amortized over many rows)
            -- For ASC: upper_bound is the exclusive upper limit (< condition)
            -- For DESC: prefix_lower is the inclusive lower limit (>= condition)
            FOR v_current IN EXECUTE v_batch_query
                USING bucketname, v_next_seek,
                    CASE WHEN v_is_asc THEN COALESCE(v_upper_bound, v_prefix_lower) ELSE v_prefix_lower END, v_file_batch_size,
                    v_next_seek_at, v_next_seek_version
            LOOP
                v_common_prefix := storage.get_common_prefix(lower(v_current.name), v_prefix_lower, v_delimiter);

                IF v_common_prefix IS NOT NULL THEN
                    -- Hit a folder: exit batch, let peek handle it. Reset
                    -- strict mode too - it may have been set by an earlier
                    -- row in this same batch (see the single-row ASC advance
                    -- below), and v_next_seek here is the folder-triggering
                    -- row's own name, which the next peek must find inclusively.
                    v_next_seek := CASE
                        WHEN v_is_asc THEN lower(v_current.name)
                        ELSE lower(v_current.name) || v_delimiter
                    END;
                    v_next_seek_at := NULL;
                    v_next_seek_version := '';
                    v_next_seek_strict := false;
                    EXIT;
                END IF;

                -- Handle offset skipping
                IF v_skipped < offsets THEN
                    v_skipped := v_skipped + 1;
                ELSE
                    -- Emit file
                    name := substring(v_current.name from v_prefix_len + 1);
                    id := v_current.id;
                    updated_at := v_current.updated_at;
                    created_at := v_current.created_at;
                    last_accessed_at := v_current.last_accessed_at;
                    metadata := v_current.metadata;
                    version := v_current.version;
                    archived_at := v_current.archived_at;
                    is_delete_marker := v_current.is_delete_marker;
                    is_versioned := v_current.is_versioned;
                    RETURN NEXT;
                    v_count := v_count + 1;
                END IF;

                -- Multi-row mode must remain on this key until all of its
                -- versions have crossed the internal batch boundary.
                IF v_multi_row THEN
                    v_next_seek := lower(v_current.name);
                    v_next_seek_at := COALESCE(v_current.archived_at, 'infinity'::timestamptz);
                    v_next_seek_version := COALESCE(v_current.version, '');
                ELSIF v_is_asc THEN
                    -- Appending the delimiter as a fake lexical successor would
                    -- skip a real key like `name || '!'` (or any character
                    -- sorting below the delimiter), which sorts between `name`
                    -- and `name || delimiter`. Track the real name and mark the
                    -- next comparison strict instead - same fix as the
                    -- exhausted-key case above.
                    v_next_seek := lower(v_current.name);
                    v_next_seek_strict := true;
                ELSE
                    v_next_seek := lower(v_current.name);
                END IF;

                EXIT WHEN v_count >= v_limit;
            END LOOP;
        END IF;

        IF v_count = v_previous_count
           AND v_skipped = v_previous_skipped
           AND v_next_seek IS NOT DISTINCT FROM v_previous_seek
           AND v_next_seek_at IS NOT DISTINCT FROM v_previous_seek_at
           AND v_next_seek_version IS NOT DISTINCT FROM v_previous_seek_version THEN
            RAISE EXCEPTION 'storage.search made no progress at seek (%, %, %)',
                v_next_seek, v_next_seek_at, v_next_seek_version;
        END IF;
    END LOOP;
END;
$_$;


ALTER FUNCTION storage.search(prefix text, bucketname text, limits integer, levels integer, offsets integer, search text, sortcolumn text, sortorder text, noncurrent_versions text, delete_markers text) OWNER TO supabase_storage_admin;

--
-- Name: search_by_timestamp(text, text, integer, integer, text, text, text, text, text, text, text); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.search_by_timestamp(p_prefix text, p_bucket_id text, p_limit integer, p_level integer, p_start_after text, p_sort_order text, p_sort_column text, p_sort_column_after text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text, p_start_after_version text DEFAULT ''::text) RETURNS TABLE(key text, name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $_$
DECLARE
    v_cursor_op text;
    v_query text;
    v_prefix text;
    v_prefix_pattern text;
    v_sort_order text;
    v_sort_column text;
    v_version_tiebreak text;
BEGIN
    v_prefix := coalesce(p_prefix, '');
    -- Keep the raw prefix for common-prefix calculations and escape only LIKE metacharacters.
    v_prefix_pattern := replace(v_prefix, chr(92), chr(92) || chr(92));
    v_prefix_pattern := replace(v_prefix_pattern, '%', chr(92) || '%');
    v_prefix_pattern := replace(v_prefix_pattern, '_', chr(92) || '_');

    -- COALESCE first: NULL NOT IN (...) evaluates to NULL (not TRUE), so a
    -- bare NOT IN check silently leaves an explicit NULL argument unreset.
    noncurrent_versions := COALESCE(noncurrent_versions, 'exclude');
    delete_markers := COALESCE(delete_markers, 'exclude');
    IF noncurrent_versions NOT IN ('exclude', 'only', 'include') THEN
        noncurrent_versions := 'exclude';
    END IF;
    IF delete_markers NOT IN ('exclude', 'only', 'include') THEN
        delete_markers := 'exclude';
    END IF;

    -- $9 is only populated in multi-row mode; it's always '' otherwise, so
    -- only use each row's real version as a tiebreak in multi-row mode.
    v_version_tiebreak := CASE WHEN noncurrent_versions IN ('only', 'include') THEN 'COALESCE(version, '''')' ELSE '''''' END;

    -- Defense-in-depth: this function is independently reachable and must
    -- not trust p_sort_order/p_sort_column to already be validated by a
    -- caller. Normalize to the same strict allow-list storage.search_v2
    -- uses before interpolating anything into dynamic SQL below.
    v_sort_order := lower(coalesce(p_sort_order, 'asc'));
    IF v_sort_order NOT IN ('asc', 'desc') THEN
        v_sort_order := 'asc';
    END IF;

    v_sort_column := lower(coalesce(p_sort_column, 'updated_at'));
    IF v_sort_column NOT IN ('updated_at', 'created_at') THEN
        v_sort_column := 'updated_at';
    END IF;

    IF v_sort_order = 'asc' THEN
        v_cursor_op := '>';
    ELSE
        v_cursor_op := '<';
    END IF;

    v_query := format($sql$
        WITH raw_objects AS (
            SELECT
                o.name AS obj_name,
                o.id AS obj_id,
                o.updated_at AS obj_updated_at,
                o.created_at AS obj_created_at,
                o.last_accessed_at AS obj_last_accessed_at,
                o.metadata AS obj_metadata,
                o.version AS obj_version,
                o.archived_at AS obj_archived_at,
                o.is_delete_marker AS obj_is_delete_marker,
                o.is_versioned AS obj_is_versioned,
                storage.get_common_prefix(o.name, $1, '/') AS common_prefix
            FROM storage.objects o
            WHERE o.bucket_id = $2
              AND o.name COLLATE "C" LIKE $10 || '%%'
              AND ($7 != 'exclude' OR o.archived_at IS NULL)
              AND ($7 != 'only' OR o.archived_at IS NOT NULL)
              AND ($8 != 'exclude' OR NOT o.is_delete_marker)
              AND ($8 != 'only' OR o.is_delete_marker)
        ),
        -- Aggregate common prefixes (folders)
        -- Both created_at and updated_at use MIN(obj_created_at) to match the old prefixes table behavior
        aggregated_prefixes AS (
            SELECT
                common_prefix AS name,
                NULL::uuid AS id,
                MIN(obj_created_at) AS updated_at,
                MIN(obj_created_at) AS created_at,
                NULL::timestamptz AS last_accessed_at,
                NULL::jsonb AS metadata,
                NULL::text AS version,
                NULL::timestamptz AS archived_at,
                NULL::boolean AS is_delete_marker,
                NULL::boolean AS is_versioned,
                TRUE AS is_prefix
            FROM raw_objects
            WHERE common_prefix IS NOT NULL
            GROUP BY common_prefix
        ),
        leaf_objects AS (
            SELECT
                obj_name AS name,
                obj_id AS id,
                obj_updated_at AS updated_at,
                obj_created_at AS created_at,
                obj_last_accessed_at AS last_accessed_at,
                obj_metadata AS metadata,
                obj_version AS version,
                obj_archived_at AS archived_at,
                obj_is_delete_marker AS is_delete_marker,
                obj_is_versioned AS is_versioned,
                FALSE AS is_prefix
            FROM raw_objects
            WHERE common_prefix IS NULL
        ),
        combined AS (
            SELECT * FROM aggregated_prefixes
            UNION ALL
            SELECT * FROM leaf_objects
        ),
        filtered AS (
            SELECT *
            FROM combined
            WHERE (
                $5 = ''
                OR ROW(
                    COALESCE(date_trunc('milliseconds', %I), 'epoch'::timestamptz),
                    name COLLATE "C",
                    %s
                ) %s ROW(
                    -- truncated the same way as the stored value above
                    date_trunc('milliseconds', COALESCE(NULLIF($6, '')::timestamptz, 'epoch'::timestamptz)),
                    $5,
                    $9
                )
            )
        )
        SELECT
            split_part(name, '/', $3) AS key,
            name,
            id,
            updated_at,
            created_at,
            last_accessed_at,
            metadata,
            version,
            archived_at,
            is_delete_marker,
            is_versioned
        FROM filtered
        ORDER BY
            COALESCE(date_trunc('milliseconds', %I), 'epoch'::timestamptz) %s,
            name COLLATE "C" %s,
            COALESCE(version, '') %s
        LIMIT $4
    $sql$,
        v_sort_column,
        v_version_tiebreak,
        v_cursor_op,
        v_sort_column,
        v_sort_order,
        v_sort_order,
        v_sort_order
    );

    -- version is the third tiebreak component for two versions of the same
    -- key tying on both timestamp and name (see filtered CTE / ORDER BY above)
    RETURN QUERY EXECUTE v_query
    USING v_prefix, p_bucket_id, p_level, p_limit, p_start_after, p_sort_column_after, noncurrent_versions, delete_markers, coalesce(p_start_after_version, ''), v_prefix_pattern;
END;
$_$;


ALTER FUNCTION storage.search_by_timestamp(p_prefix text, p_bucket_id text, p_limit integer, p_level integer, p_start_after text, p_sort_order text, p_sort_column text, p_sort_column_after text, noncurrent_versions text, delete_markers text, p_start_after_version text) OWNER TO supabase_storage_admin;

--
-- Name: search_v2(text, text, integer, integer, text, text, text, text, text, text, timestamp with time zone, text, boolean); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.search_v2(prefix text, bucket_name text, limits integer DEFAULT 100, levels integer DEFAULT 1, start_after text DEFAULT ''::text, sort_order text DEFAULT 'asc'::text, sort_column text DEFAULT 'name'::text, sort_column_after text DEFAULT ''::text, noncurrent_versions text DEFAULT 'exclude'::text, delete_markers text DEFAULT 'exclude'::text, start_after_archived_at timestamp with time zone DEFAULT NULL::timestamp with time zone, start_after_version text DEFAULT ''::text, start_after_is_continuation boolean DEFAULT false) RETURNS TABLE(key text, name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb, version text, archived_at timestamp with time zone, is_delete_marker boolean, is_versioned boolean)
    LANGUAGE plpgsql STABLE
    AS $$
DECLARE
    v_sort_col text;
    v_sort_ord text;
    v_limit int;
BEGIN
    -- Cap limit to maximum of 1500 records
    v_limit := LEAST(coalesce(limits, 100), 1500);

    -- Validate and normalize sort_order
    v_sort_ord := lower(coalesce(sort_order, 'asc'));
    IF v_sort_ord NOT IN ('asc', 'desc') THEN
        v_sort_ord := 'asc';
    END IF;

    -- Validate and normalize sort_column
    v_sort_col := lower(coalesce(sort_column, 'name'));
    IF v_sort_col NOT IN ('name', 'updated_at', 'created_at') THEN
        v_sort_col := 'name';
    END IF;

    -- Route to appropriate implementation
    IF v_sort_col = 'name' THEN
        -- Use list_objects_with_delimiter for name sorting (most efficient: O(k * log n))
        RETURN QUERY
        SELECT
            split_part(l.name, '/', levels) AS key,
            l.name AS name,
            l.id,
            l.updated_at,
            l.created_at,
            l.last_accessed_at,
            l.metadata,
            l.version,
            l.archived_at,
            l.is_delete_marker,
            l.is_versioned
        FROM storage.list_objects_with_delimiter(
            bucket_name,
            coalesce(prefix, ''),
            '/',
            v_limit,
            CASE WHEN start_after_is_continuation THEN '' ELSE start_after END,
            CASE WHEN start_after_is_continuation THEN start_after ELSE '' END,
            v_sort_ord,
            noncurrent_versions,
            delete_markers,
            start_after_archived_at,
            start_after_version
        ) l;
    ELSE
        -- Use aggregation approach for timestamp sorting
        -- Not efficient for large datasets but supports correct pagination
        RETURN QUERY SELECT * FROM storage.search_by_timestamp(
            prefix, bucket_name, v_limit, levels, start_after,
            v_sort_ord, v_sort_col, sort_column_after,
            noncurrent_versions, delete_markers, start_after_version
        );
    END IF;
END;
$$;


ALTER FUNCTION storage.search_v2(prefix text, bucket_name text, limits integer, levels integer, start_after text, sort_order text, sort_column text, sort_column_after text, noncurrent_versions text, delete_markers text, start_after_archived_at timestamp with time zone, start_after_version text, start_after_is_continuation boolean) OWNER TO supabase_storage_admin;

--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW; 
END;
$$;


ALTER FUNCTION storage.update_updated_at_column() OWNER TO supabase_storage_admin;

--
-- Name: wake_lifecycle_state(); Type: FUNCTION; Schema: storage; Owner: supabase_storage_admin
--

CREATE FUNCTION storage.wake_lifecycle_state() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.lifecycle_configuration IS NULL THEN
        RETURN NEW;
    END IF;

    PERFORM storage.reconcile_lifecycle_state(NEW.id, false);
    RETURN NEW;
END;
$$;


ALTER FUNCTION storage.wake_lifecycle_state() OWNER TO supabase_storage_admin;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: audit_log_entries; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.audit_log_entries (
    instance_id uuid,
    id uuid NOT NULL,
    payload json,
    created_at timestamp with time zone,
    ip_address character varying(64) DEFAULT ''::character varying NOT NULL
);


ALTER TABLE auth.audit_log_entries OWNER TO supabase_auth_admin;

--
-- Name: TABLE audit_log_entries; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.audit_log_entries IS 'Auth: Audit trail for user actions.';


--
-- Name: custom_oauth_providers; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.custom_oauth_providers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    provider_type text NOT NULL,
    identifier text NOT NULL,
    name text NOT NULL,
    client_id text NOT NULL,
    client_secret text NOT NULL,
    acceptable_client_ids text[] DEFAULT '{}'::text[] NOT NULL,
    scopes text[] DEFAULT '{}'::text[] NOT NULL,
    pkce_enabled boolean DEFAULT true NOT NULL,
    attribute_mapping jsonb DEFAULT '{}'::jsonb NOT NULL,
    authorization_params jsonb DEFAULT '{}'::jsonb NOT NULL,
    enabled boolean DEFAULT true NOT NULL,
    email_optional boolean DEFAULT false NOT NULL,
    issuer text,
    discovery_url text,
    skip_nonce_check boolean DEFAULT false NOT NULL,
    cached_discovery jsonb,
    discovery_cached_at timestamp with time zone,
    authorization_url text,
    token_url text,
    userinfo_url text,
    jwks_uri text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    custom_claims_allowlist text[] DEFAULT '{}'::text[] NOT NULL,
    client_auth_method text DEFAULT 'client_secret'::text NOT NULL,
    client_assertion_audience text,
    CONSTRAINT custom_oauth_providers_authorization_url_https CHECK (((authorization_url IS NULL) OR (authorization_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_authorization_url_length CHECK (((authorization_url IS NULL) OR (char_length(authorization_url) <= 2048))),
    CONSTRAINT custom_oauth_providers_client_id_length CHECK (((char_length(client_id) >= 1) AND (char_length(client_id) <= 512))),
    CONSTRAINT custom_oauth_providers_discovery_url_length CHECK (((discovery_url IS NULL) OR (char_length(discovery_url) <= 2048))),
    CONSTRAINT custom_oauth_providers_identifier_format CHECK ((identifier ~ '^[a-z0-9][a-z0-9:-]{0,48}[a-z0-9]$'::text)),
    CONSTRAINT custom_oauth_providers_issuer_length CHECK (((issuer IS NULL) OR ((char_length(issuer) >= 1) AND (char_length(issuer) <= 2048)))),
    CONSTRAINT custom_oauth_providers_jwks_uri_https CHECK (((jwks_uri IS NULL) OR (jwks_uri ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_jwks_uri_length CHECK (((jwks_uri IS NULL) OR (char_length(jwks_uri) <= 2048))),
    CONSTRAINT custom_oauth_providers_name_length CHECK (((char_length(name) >= 1) AND (char_length(name) <= 100))),
    CONSTRAINT custom_oauth_providers_oauth2_requires_endpoints CHECK (((provider_type <> 'oauth2'::text) OR ((authorization_url IS NOT NULL) AND (token_url IS NOT NULL) AND (userinfo_url IS NOT NULL)))),
    CONSTRAINT custom_oauth_providers_oidc_discovery_url_https CHECK (((provider_type <> 'oidc'::text) OR (discovery_url IS NULL) OR (discovery_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_oidc_issuer_https CHECK (((provider_type <> 'oidc'::text) OR (issuer IS NULL) OR (issuer ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_oidc_requires_issuer CHECK (((provider_type <> 'oidc'::text) OR (issuer IS NOT NULL))),
    CONSTRAINT custom_oauth_providers_provider_type_check CHECK ((provider_type = ANY (ARRAY['oauth2'::text, 'oidc'::text]))),
    CONSTRAINT custom_oauth_providers_token_url_https CHECK (((token_url IS NULL) OR (token_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_token_url_length CHECK (((token_url IS NULL) OR (char_length(token_url) <= 2048))),
    CONSTRAINT custom_oauth_providers_userinfo_url_https CHECK (((userinfo_url IS NULL) OR (userinfo_url ~~ 'https://%'::text))),
    CONSTRAINT custom_oauth_providers_userinfo_url_length CHECK (((userinfo_url IS NULL) OR (char_length(userinfo_url) <= 2048)))
);


ALTER TABLE auth.custom_oauth_providers OWNER TO supabase_auth_admin;

--
-- Name: flow_state; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.flow_state (
    id uuid NOT NULL,
    user_id uuid,
    auth_code text,
    code_challenge_method auth.code_challenge_method,
    code_challenge text,
    provider_type text NOT NULL,
    provider_access_token text,
    provider_refresh_token text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    authentication_method text NOT NULL,
    auth_code_issued_at timestamp with time zone,
    invite_token text,
    referrer text,
    oauth_client_state_id uuid,
    linking_target_id uuid,
    email_optional boolean DEFAULT false NOT NULL
);


ALTER TABLE auth.flow_state OWNER TO supabase_auth_admin;

--
-- Name: TABLE flow_state; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.flow_state IS 'Stores metadata for all OAuth/SSO login flows';


--
-- Name: identities; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.identities (
    provider_id text NOT NULL,
    user_id uuid NOT NULL,
    identity_data jsonb NOT NULL,
    provider text NOT NULL,
    last_sign_in_at timestamp with time zone,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    email text GENERATED ALWAYS AS (lower((identity_data ->> 'email'::text))) STORED,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


ALTER TABLE auth.identities OWNER TO supabase_auth_admin;

--
-- Name: TABLE identities; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.identities IS 'Auth: Stores identities associated to a user.';


--
-- Name: COLUMN identities.email; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.identities.email IS 'Auth: Email is a generated column that references the optional email property in the identity_data';


--
-- Name: instances; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.instances (
    id uuid NOT NULL,
    uuid uuid,
    raw_base_config text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone
);


ALTER TABLE auth.instances OWNER TO supabase_auth_admin;

--
-- Name: TABLE instances; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.instances IS 'Auth: Manages users across multiple sites.';


--
-- Name: mfa_amr_claims; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.mfa_amr_claims (
    session_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    authentication_method text NOT NULL,
    id uuid NOT NULL
);


ALTER TABLE auth.mfa_amr_claims OWNER TO supabase_auth_admin;

--
-- Name: TABLE mfa_amr_claims; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.mfa_amr_claims IS 'auth: stores authenticator method reference claims for multi factor authentication';


--
-- Name: mfa_challenges; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.mfa_challenges (
    id uuid NOT NULL,
    factor_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    verified_at timestamp with time zone,
    ip_address inet NOT NULL,
    otp_code text,
    web_authn_session_data jsonb
);


ALTER TABLE auth.mfa_challenges OWNER TO supabase_auth_admin;

--
-- Name: TABLE mfa_challenges; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.mfa_challenges IS 'auth: stores metadata about challenge requests made';


--
-- Name: mfa_factors; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.mfa_factors (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    friendly_name text,
    factor_type auth.factor_type NOT NULL,
    status auth.factor_status NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    secret text,
    phone text,
    last_challenged_at timestamp with time zone,
    web_authn_credential jsonb,
    web_authn_aaguid uuid,
    last_webauthn_challenge_data jsonb
);


ALTER TABLE auth.mfa_factors OWNER TO supabase_auth_admin;

--
-- Name: TABLE mfa_factors; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.mfa_factors IS 'auth: stores metadata about factors';


--
-- Name: COLUMN mfa_factors.last_webauthn_challenge_data; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.mfa_factors.last_webauthn_challenge_data IS 'Stores the latest WebAuthn challenge data including attestation/assertion for customer verification';


--
-- Name: mfa_recovery_code_sets; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.mfa_recovery_code_sets (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    mfa_factor_id uuid NOT NULL,
    failed_verification_count integer DEFAULT 0 NOT NULL,
    verification_locked_until timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT mfa_recovery_code_sets_failed_verification_count_check CHECK ((failed_verification_count >= 0))
);


ALTER TABLE auth.mfa_recovery_code_sets OWNER TO supabase_auth_admin;

--
-- Name: mfa_recovery_codes; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.mfa_recovery_codes (
    id uuid NOT NULL,
    mfa_recovery_code_set_id uuid NOT NULL,
    code_hash text NOT NULL,
    consumed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE auth.mfa_recovery_codes OWNER TO supabase_auth_admin;

--
-- Name: oauth_authorizations; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.oauth_authorizations (
    id uuid NOT NULL,
    authorization_id text NOT NULL,
    client_id uuid NOT NULL,
    user_id uuid,
    redirect_uri text NOT NULL,
    scope text NOT NULL,
    state text,
    resource text,
    code_challenge text,
    code_challenge_method auth.code_challenge_method,
    response_type auth.oauth_response_type DEFAULT 'code'::auth.oauth_response_type NOT NULL,
    status auth.oauth_authorization_status DEFAULT 'pending'::auth.oauth_authorization_status NOT NULL,
    authorization_code text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '00:03:00'::interval) NOT NULL,
    approved_at timestamp with time zone,
    nonce text,
    CONSTRAINT oauth_authorizations_authorization_code_length CHECK ((char_length(authorization_code) <= 255)),
    CONSTRAINT oauth_authorizations_code_challenge_length CHECK ((char_length(code_challenge) <= 128)),
    CONSTRAINT oauth_authorizations_expires_at_future CHECK ((expires_at > created_at)),
    CONSTRAINT oauth_authorizations_nonce_length CHECK ((char_length(nonce) <= 255)),
    CONSTRAINT oauth_authorizations_redirect_uri_length CHECK ((char_length(redirect_uri) <= 2048)),
    CONSTRAINT oauth_authorizations_resource_length CHECK ((char_length(resource) <= 2048)),
    CONSTRAINT oauth_authorizations_scope_length CHECK ((char_length(scope) <= 4096)),
    CONSTRAINT oauth_authorizations_state_length CHECK ((char_length(state) <= 4096))
);


ALTER TABLE auth.oauth_authorizations OWNER TO supabase_auth_admin;

--
-- Name: oauth_client_states; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.oauth_client_states (
    id uuid NOT NULL,
    provider_type text NOT NULL,
    code_verifier text,
    created_at timestamp with time zone NOT NULL
);


ALTER TABLE auth.oauth_client_states OWNER TO supabase_auth_admin;

--
-- Name: TABLE oauth_client_states; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.oauth_client_states IS 'Stores OAuth states for third-party provider authentication flows where Supabase acts as the OAuth client.';


--
-- Name: oauth_clients; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.oauth_clients (
    id uuid NOT NULL,
    client_secret_hash text,
    registration_type auth.oauth_registration_type NOT NULL,
    redirect_uris text NOT NULL,
    grant_types text NOT NULL,
    client_name text,
    client_uri text,
    logo_uri text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone,
    client_type auth.oauth_client_type DEFAULT 'confidential'::auth.oauth_client_type NOT NULL,
    token_endpoint_auth_method text NOT NULL,
    CONSTRAINT oauth_clients_client_name_length CHECK ((char_length(client_name) <= 1024)),
    CONSTRAINT oauth_clients_client_uri_length CHECK ((char_length(client_uri) <= 2048)),
    CONSTRAINT oauth_clients_logo_uri_length CHECK ((char_length(logo_uri) <= 2048)),
    CONSTRAINT oauth_clients_token_endpoint_auth_method_check CHECK ((token_endpoint_auth_method = ANY (ARRAY['client_secret_basic'::text, 'client_secret_post'::text, 'none'::text])))
);


ALTER TABLE auth.oauth_clients OWNER TO supabase_auth_admin;

--
-- Name: oauth_consents; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.oauth_consents (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    client_id uuid NOT NULL,
    scopes text NOT NULL,
    granted_at timestamp with time zone DEFAULT now() NOT NULL,
    revoked_at timestamp with time zone,
    CONSTRAINT oauth_consents_revoked_after_granted CHECK (((revoked_at IS NULL) OR (revoked_at >= granted_at))),
    CONSTRAINT oauth_consents_scopes_length CHECK ((char_length(scopes) <= 2048)),
    CONSTRAINT oauth_consents_scopes_not_empty CHECK ((char_length(TRIM(BOTH FROM scopes)) > 0))
);


ALTER TABLE auth.oauth_consents OWNER TO supabase_auth_admin;

--
-- Name: one_time_tokens; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.one_time_tokens (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    token_type auth.one_time_token_type NOT NULL,
    token_hash text NOT NULL,
    relates_to text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    link_token_hash text,
    CONSTRAINT one_time_tokens_token_hash_check CHECK ((char_length(token_hash) > 0))
);


ALTER TABLE auth.one_time_tokens OWNER TO supabase_auth_admin;

--
-- Name: refresh_tokens; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.refresh_tokens (
    instance_id uuid,
    id bigint NOT NULL,
    token character varying(255),
    user_id character varying(255),
    revoked boolean,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    parent character varying(255),
    session_id uuid
);


ALTER TABLE auth.refresh_tokens OWNER TO supabase_auth_admin;

--
-- Name: TABLE refresh_tokens; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.refresh_tokens IS 'Auth: Store of tokens used to refresh JWT tokens once they expire.';


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE; Schema: auth; Owner: supabase_auth_admin
--

CREATE SEQUENCE auth.refresh_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE auth.refresh_tokens_id_seq OWNER TO supabase_auth_admin;

--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: auth; Owner: supabase_auth_admin
--

ALTER SEQUENCE auth.refresh_tokens_id_seq OWNED BY auth.refresh_tokens.id;


--
-- Name: saml_providers; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.saml_providers (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    entity_id text NOT NULL,
    metadata_xml text NOT NULL,
    metadata_url text,
    attribute_mapping jsonb,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    name_id_format text,
    dedicated_scope boolean,
    CONSTRAINT "entity_id not empty" CHECK ((char_length(entity_id) > 0)),
    CONSTRAINT "metadata_url not empty" CHECK (((metadata_url = NULL::text) OR (char_length(metadata_url) > 0))),
    CONSTRAINT "metadata_xml not empty" CHECK ((char_length(metadata_xml) > 0))
);


ALTER TABLE auth.saml_providers OWNER TO supabase_auth_admin;

--
-- Name: TABLE saml_providers; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.saml_providers IS 'Auth: Manages SAML Identity Provider connections.';


--
-- Name: saml_relay_states; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.saml_relay_states (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    request_id text NOT NULL,
    for_email text,
    redirect_to text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    flow_state_id uuid,
    CONSTRAINT "request_id not empty" CHECK ((char_length(request_id) > 0))
);


ALTER TABLE auth.saml_relay_states OWNER TO supabase_auth_admin;

--
-- Name: TABLE saml_relay_states; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.saml_relay_states IS 'Auth: Contains SAML Relay State information for each Service Provider initiated login.';


--
-- Name: schema_migrations; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.schema_migrations (
    version character varying(255) NOT NULL
);


ALTER TABLE auth.schema_migrations OWNER TO supabase_auth_admin;

--
-- Name: TABLE schema_migrations; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.schema_migrations IS 'Auth: Manages updates to the auth system.';


--
-- Name: scim_tokens; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.scim_tokens (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    token_hash text NOT NULL,
    prefix text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone,
    revoked_at timestamp with time zone,
    last_used_at timestamp with time zone,
    CONSTRAINT scim_tokens_expires_at_future CHECK (((expires_at IS NULL) OR (expires_at > created_at))),
    CONSTRAINT scim_tokens_revoked_after_created CHECK (((revoked_at IS NULL) OR (revoked_at >= created_at))),
    CONSTRAINT scim_tokens_token_hash_check CHECK ((token_hash ~ '^[0-9a-f]{64}$'::text))
);


ALTER TABLE auth.scim_tokens OWNER TO supabase_auth_admin;

--
-- Name: scim_users; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.scim_users (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    user_id uuid,
    resource jsonb NOT NULL,
    user_name text GENERATED ALWAYS AS (lower((resource ->> 'userName'::text))) STORED NOT NULL,
    external_id text GENERATED ALWAYS AS ((resource ->> 'externalId'::text)) STORED,
    active boolean GENERATED ALWAYS AS (COALESCE(((resource ->> 'active'::text))::boolean, true)) STORED NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE auth.scim_users OWNER TO supabase_auth_admin;

--
-- Name: sessions; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.sessions (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    factor_id uuid,
    aal auth.aal_level,
    not_after timestamp with time zone,
    refreshed_at timestamp without time zone,
    user_agent text,
    ip inet,
    tag text,
    oauth_client_id uuid,
    refresh_token_hmac_key text,
    refresh_token_counter bigint,
    scopes text,
    CONSTRAINT sessions_scopes_length CHECK ((char_length(scopes) <= 4096))
);


ALTER TABLE auth.sessions OWNER TO supabase_auth_admin;

--
-- Name: TABLE sessions; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.sessions IS 'Auth: Stores session data associated to a user.';


--
-- Name: COLUMN sessions.not_after; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.sessions.not_after IS 'Auth: Not after is a nullable column that contains a timestamp after which the session should be regarded as expired.';


--
-- Name: COLUMN sessions.refresh_token_hmac_key; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.sessions.refresh_token_hmac_key IS 'Holds a HMAC-SHA256 key used to sign refresh tokens for this session.';


--
-- Name: COLUMN sessions.refresh_token_counter; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.sessions.refresh_token_counter IS 'Holds the ID (counter) of the last issued refresh token.';


--
-- Name: sso_domains; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.sso_domains (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    domain text NOT NULL,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT "domain not empty" CHECK ((char_length(domain) > 0))
);


ALTER TABLE auth.sso_domains OWNER TO supabase_auth_admin;

--
-- Name: TABLE sso_domains; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.sso_domains IS 'Auth: Manages SSO email address domain mapping to an SSO Identity Provider.';


--
-- Name: sso_providers; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.sso_providers (
    id uuid NOT NULL,
    resource_id text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    disabled boolean,
    CONSTRAINT "resource_id not empty" CHECK (((resource_id = NULL::text) OR (char_length(resource_id) > 0)))
);


ALTER TABLE auth.sso_providers OWNER TO supabase_auth_admin;

--
-- Name: TABLE sso_providers; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.sso_providers IS 'Auth: Manages SSO identity provider information; see saml_providers for SAML.';


--
-- Name: COLUMN sso_providers.resource_id; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.sso_providers.resource_id IS 'Auth: Uniquely identifies a SSO provider according to a user-chosen resource ID (case insensitive), useful in infrastructure as code.';


--
-- Name: users; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.users (
    instance_id uuid,
    id uuid NOT NULL,
    aud character varying(255),
    role character varying(255),
    email character varying(255),
    encrypted_password character varying(255),
    email_confirmed_at timestamp with time zone,
    invited_at timestamp with time zone,
    confirmation_token character varying(255),
    confirmation_sent_at timestamp with time zone,
    recovery_token character varying(255),
    recovery_sent_at timestamp with time zone,
    email_change_token_new character varying(255),
    email_change character varying(255),
    email_change_sent_at timestamp with time zone,
    last_sign_in_at timestamp with time zone,
    raw_app_meta_data jsonb,
    raw_user_meta_data jsonb,
    is_super_admin boolean,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    phone text DEFAULT NULL::character varying,
    phone_confirmed_at timestamp with time zone,
    phone_change text DEFAULT ''::character varying,
    phone_change_token character varying(255) DEFAULT ''::character varying,
    phone_change_sent_at timestamp with time zone,
    confirmed_at timestamp with time zone GENERATED ALWAYS AS (LEAST(email_confirmed_at, phone_confirmed_at)) STORED,
    email_change_token_current character varying(255) DEFAULT ''::character varying,
    email_change_confirm_status smallint DEFAULT 0,
    banned_until timestamp with time zone,
    reauthentication_token character varying(255) DEFAULT ''::character varying,
    reauthentication_sent_at timestamp with time zone,
    is_sso_user boolean DEFAULT false NOT NULL,
    deleted_at timestamp with time zone,
    is_anonymous boolean DEFAULT false NOT NULL,
    CONSTRAINT users_email_change_confirm_status_check CHECK (((email_change_confirm_status >= 0) AND (email_change_confirm_status <= 2)))
);


ALTER TABLE auth.users OWNER TO supabase_auth_admin;

--
-- Name: TABLE users; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON TABLE auth.users IS 'Auth: Stores user login data within a secure schema.';


--
-- Name: COLUMN users.is_sso_user; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON COLUMN auth.users.is_sso_user IS 'Auth: Set this column to true when the account comes from SSO. These accounts can have duplicate emails.';


--
-- Name: webauthn_challenges; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.webauthn_challenges (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    challenge_type text NOT NULL,
    session_data jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    CONSTRAINT webauthn_challenges_challenge_type_check CHECK ((challenge_type = ANY (ARRAY['signup'::text, 'registration'::text, 'authentication'::text])))
);


ALTER TABLE auth.webauthn_challenges OWNER TO supabase_auth_admin;

--
-- Name: webauthn_credentials; Type: TABLE; Schema: auth; Owner: supabase_auth_admin
--

CREATE TABLE auth.webauthn_credentials (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    credential_id bytea NOT NULL,
    public_key bytea NOT NULL,
    attestation_type text DEFAULT ''::text NOT NULL,
    aaguid uuid,
    sign_count bigint DEFAULT 0 NOT NULL,
    transports jsonb DEFAULT '[]'::jsonb NOT NULL,
    backup_eligible boolean DEFAULT false NOT NULL,
    backed_up boolean DEFAULT false NOT NULL,
    friendly_name text DEFAULT ''::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    last_used_at timestamp with time zone
);


ALTER TABLE auth.webauthn_credentials OWNER TO supabase_auth_admin;

--
-- Name: AccountBoardColumn; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AccountBoardColumn" (
    id text NOT NULL,
    "ownerId" text NOT NULL,
    name text NOT NULL,
    "normalizedName" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."AccountBoardColumn" OWNER TO postgres;

--
-- Name: AccountBoardPlacement; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AccountBoardPlacement" (
    id text NOT NULL,
    "ownerId" text NOT NULL,
    "companyId" text NOT NULL,
    "columnId" text NOT NULL
);


ALTER TABLE public."AccountBoardPlacement" OWNER TO postgres;

--
-- Name: Activity; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Activity" (
    id text NOT NULL,
    type public."ActivityType" NOT NULL,
    subject text NOT NULL,
    body text,
    "leadId" text,
    "contactId" text,
    "userId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Activity" OWNER TO postgres;

--
-- Name: AuditLog; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AuditLog" (
    id text NOT NULL,
    "actorId" text,
    action text NOT NULL,
    entity text NOT NULL,
    "entityId" text,
    metadata jsonb DEFAULT '{}'::jsonb NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."AuditLog" OWNER TO postgres;

--
-- Name: Company; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Company" (
    id text NOT NULL,
    name text NOT NULL,
    industry text,
    website text,
    city text,
    state text,
    country text DEFAULT 'India'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    regions text[] DEFAULT ARRAY[]::text[] NOT NULL,
    "parentCompanyId" text,
    "ownerId" text,
    "isArchived" boolean DEFAULT false NOT NULL,
    phone text,
    "annualRevenue" numeric(14,2),
    "companySize" text,
    "customerSince" timestamp(3) without time zone,
    "customerType" text,
    "targetAccount" boolean DEFAULT false NOT NULL,
    "idealCustomerProfileTier" text,
    "numberOfBlockers" integer DEFAULT 0 NOT NULL,
    "numberOfBuyingRoleContacts" integer DEFAULT 0 NOT NULL,
    "numberOfDecisionMakers" integer DEFAULT 0 NOT NULL,
    "customFields" jsonb DEFAULT '{}'::jsonb NOT NULL,
    "domainName" text,
    "postalCode" text,
    "numberOfEmployees" integer,
    "timeZone" text,
    description text,
    "linkedinCompanyPage" text,
    "ownerName" text,
    "lifecycleStage" text DEFAULT 'Subscriber'::text NOT NULL,
    "accountSource" text,
    "gstNumber" text,
    "billingStreet" text,
    "billingCity" text,
    "billingState" text,
    "billingPostalCode" text,
    "billingCountry" text,
    "shippingStreet" text,
    "shippingCity" text,
    "shippingState" text,
    "shippingPostalCode" text,
    "shippingCountry" text,
    "shippingSameAsBilling" boolean DEFAULT false NOT NULL,
    "marketType" text,
    "createdById" text,
    "accountNumber" integer NOT NULL
);


ALTER TABLE public."Company" OWNER TO postgres;

--
-- Name: Company_accountNumber_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Company_accountNumber_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Company_accountNumber_seq" OWNER TO postgres;

--
-- Name: Company_accountNumber_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Company_accountNumber_seq" OWNED BY public."Company"."accountNumber";


--
-- Name: Contact; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Contact" (
    id text NOT NULL,
    "firstName" text NOT NULL,
    "lastName" text,
    email text,
    phone text,
    title text,
    "companyId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "ownerId" text,
    "lifecycleStage" text,
    "leadStatus" text,
    "contactSource" text,
    "lastContactedAt" timestamp(3) without time zone,
    "nextFollowUpAt" timestamp(3) without time zone,
    department text,
    "roleInPurchase" text,
    salutation text,
    mobile text,
    "reportsTo" text,
    "authorityLevel" text,
    description text,
    "sameAsCompanyAddress" boolean DEFAULT false NOT NULL,
    "mailingCountry" text,
    "mailingStreet" text,
    "mailingAddress2" text,
    "mailingCity" text,
    "mailingState" text,
    "mailingPostalCode" text
);


ALTER TABLE public."Contact" OWNER TO postgres;

--
-- Name: Deal; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Deal" (
    id text NOT NULL,
    name text NOT NULL,
    pipeline text DEFAULT 'Sales Pipeline'::text NOT NULL,
    stage text DEFAULT 'Appointment Scheduled'::text NOT NULL,
    amount numeric(12,2),
    "closeDate" timestamp(3) without time zone,
    "dealType" text,
    priority public."Priority" DEFAULT 'MEDIUM'::public."Priority" NOT NULL,
    "ownerId" text,
    "contactId" text,
    "companyId" text,
    "lineItems" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "expectedCloseDate" timestamp(3) without time zone,
    "lastActivityAt" timestamp(3) without time zone,
    probability integer,
    "productCategory" text,
    "stageChangedAt" timestamp(3) without time zone,
    "pipelineId" text,
    "stageId" text
);


ALTER TABLE public."Deal" OWNER TO postgres;

--
-- Name: Dealer; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Dealer" (
    id text NOT NULL,
    code text,
    name text NOT NULL,
    region text,
    city text,
    state text,
    "companyId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Dealer" OWNER TO postgres;

--
-- Name: FileAsset; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FileAsset" (
    id text NOT NULL,
    filename text NOT NULL,
    "mimeType" text NOT NULL,
    size integer NOT NULL,
    url text NOT NULL,
    "leadId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."FileAsset" OWNER TO postgres;

--
-- Name: FollowUp; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FollowUp" (
    id text NOT NULL,
    title text NOT NULL,
    "dueAt" timestamp(3) without time zone NOT NULL,
    "completedAt" timestamp(3) without time zone,
    "leadId" text,
    "ownerId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "companyId" text,
    "noteId" text,
    type text DEFAULT 'TASK'::text NOT NULL
);


ALTER TABLE public."FollowUp" OWNER TO postgres;

--
-- Name: IdempotencyRecord; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."IdempotencyRecord" (
    id text NOT NULL,
    key text NOT NULL,
    status integer NOT NULL,
    response jsonb NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."IdempotencyRecord" OWNER TO postgres;

--
-- Name: Integration; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Integration" (
    id text NOT NULL,
    provider text NOT NULL,
    status text NOT NULL,
    config jsonb DEFAULT '{}'::jsonb NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Integration" OWNER TO postgres;

--
-- Name: Lead; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Lead" (
    id text NOT NULL,
    title text NOT NULL,
    status public."LeadStatus" DEFAULT 'NEW'::public."LeadStatus" NOT NULL,
    priority public."Priority" DEFAULT 'MEDIUM'::public."Priority" NOT NULL,
    value numeric(12,2),
    source text,
    "expectedCloseAt" timestamp(3) without time zone,
    "ownerId" text,
    "companyId" text,
    "contactId" text,
    "dealerId" text,
    "stageId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Lead" OWNER TO postgres;

--
-- Name: Meeting; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Meeting" (
    id text NOT NULL,
    name text NOT NULL,
    "activityAt" timestamp(3) without time zone NOT NULL,
    "ownerId" text,
    type text,
    outcome text,
    location text,
    "contactId" text,
    "dealId" text,
    "companyId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Meeting" OWNER TO postgres;

--
-- Name: MeetingReminder; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."MeetingReminder" (
    id text NOT NULL,
    "meetingId" text NOT NULL,
    "remindAt" timestamp(3) without time zone NOT NULL,
    "offsetMin" integer NOT NULL,
    dismissed boolean DEFAULT false NOT NULL,
    delivered boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."MeetingReminder" OWNER TO postgres;

--
-- Name: Note; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Note" (
    id text NOT NULL,
    body text NOT NULL,
    "leadId" text,
    "contactId" text,
    "authorId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    title text,
    "companyId" text
);


ALTER TABLE public."Note" OWNER TO postgres;

--
-- Name: NoteActivity; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."NoteActivity" (
    id text NOT NULL,
    "noteId" text NOT NULL,
    "activityId" text NOT NULL,
    kind text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."NoteActivity" OWNER TO postgres;

--
-- Name: Permission; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Permission" (
    id text NOT NULL,
    action text NOT NULL,
    subject text NOT NULL,
    description text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Permission" OWNER TO postgres;

--
-- Name: Pipeline; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Pipeline" (
    id text NOT NULL,
    name text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Pipeline" OWNER TO postgres;

--
-- Name: PipelineStage; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."PipelineStage" (
    id text NOT NULL,
    name text NOT NULL,
    "order" integer NOT NULL,
    color text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "pipelineId" text,
    description text,
    probability integer
);


ALTER TABLE public."PipelineStage" OWNER TO postgres;

--
-- Name: Product; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Product" (
    id text NOT NULL,
    sku text NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    category text,
    categories jsonb DEFAULT '[]'::jsonb NOT NULL,
    page integer,
    features jsonb DEFAULT '[]'::jsonb NOT NULL,
    "descriptionHtml" text,
    images jsonb DEFAULT '[]'::jsonb NOT NULL,
    "isArchived" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Product" OWNER TO postgres;

--
-- Name: ProductVariant; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ProductVariant" (
    id text NOT NULL,
    "productId" text NOT NULL,
    sku text NOT NULL,
    name text NOT NULL,
    slug text,
    specs jsonb DEFAULT '{}'::jsonb NOT NULL,
    "specsText" text,
    pack integer,
    price numeric(14,2),
    "priceLabel" text,
    "priceBasis" text,
    "inStock" boolean DEFAULT false NOT NULL,
    images jsonb DEFAULT '[]'::jsonb NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ProductVariant" OWNER TO postgres;

--
-- Name: Report; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Report" (
    id text NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    filters jsonb DEFAULT '{}'::jsonb NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Report" OWNER TO postgres;

--
-- Name: Role; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Role" (
    id text NOT NULL,
    name text NOT NULL,
    description text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Role" OWNER TO postgres;

--
-- Name: RolePermission; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."RolePermission" (
    "roleId" text NOT NULL,
    "permissionId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."RolePermission" OWNER TO postgres;

--
-- Name: Segment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Segment" (
    id text NOT NULL,
    name text NOT NULL,
    description text,
    "objectType" public."SegmentObject" NOT NULL,
    filters jsonb DEFAULT '{}'::jsonb NOT NULL,
    "isDeleted" boolean DEFAULT false NOT NULL,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Segment" OWNER TO postgres;

--
-- Name: Setting; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Setting" (
    id text NOT NULL,
    key text NOT NULL,
    value jsonb NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Setting" OWNER TO postgres;

--
-- Name: Task; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Task" (
    id text NOT NULL,
    title text NOT NULL,
    "dueAt" timestamp(3) without time zone,
    priority public."Priority" DEFAULT 'MEDIUM'::public."Priority",
    "doneAt" timestamp(3) without time zone,
    "leadId" text,
    "assigneeId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "companyId" text,
    "reminderAt" timestamp(3) without time zone,
    "taskType" text DEFAULT 'TODO'::text NOT NULL,
    queue text,
    notes text,
    status public."TaskStatus" DEFAULT 'TODO'::public."TaskStatus" NOT NULL,
    "contactId" text
);


ALTER TABLE public."Task" OWNER TO postgres;

--
-- Name: User; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."User" (
    id text NOT NULL,
    email text NOT NULL,
    "passwordHash" text NOT NULL,
    name text NOT NULL,
    phone text,
    "refreshTokenHash" text,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    designation text,
    "sourceStaffId" text,
    "managerId" text
);


ALTER TABLE public."User" OWNER TO postgres;

--
-- Name: UserRole; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."UserRole" (
    "userId" text NOT NULL,
    "roleId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."UserRole" OWNER TO postgres;

--
-- Name: Visit; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Visit" (
    id text NOT NULL,
    purpose text NOT NULL,
    "visitedAt" timestamp(3) without time zone NOT NULL,
    location text,
    "dealerId" text,
    "userId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Visit" OWNER TO postgres;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO postgres;

--
-- Name: messages; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.messages (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    inserted_at timestamp without time zone DEFAULT timezone('utc'::text, clock_timestamp()) NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    binary_payload bytea,
    skip_broadcast boolean DEFAULT false NOT NULL,
    expires_at timestamp without time zone
)
PARTITION BY RANGE (inserted_at);


ALTER TABLE realtime.messages OWNER TO supabase_realtime_admin;

--
-- Name: schema_migrations; Type: TABLE; Schema: realtime; Owner: supabase_admin
--

CREATE TABLE realtime.schema_migrations (
    version bigint NOT NULL,
    inserted_at timestamp(0) without time zone DEFAULT now()
);


ALTER TABLE realtime.schema_migrations OWNER TO supabase_admin;

--
-- Name: subscription; Type: TABLE; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TABLE realtime.subscription (
    id bigint NOT NULL,
    subscription_id uuid NOT NULL,
    entity regclass NOT NULL,
    filters realtime.user_defined_filter[] DEFAULT '{}'::realtime.user_defined_filter[] NOT NULL,
    claims jsonb NOT NULL,
    claims_role regrole GENERATED ALWAYS AS (realtime.to_regrole((claims ->> 'role'::text))) STORED NOT NULL,
    created_at timestamp without time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    action_filter text DEFAULT '*'::text,
    selected_columns text[],
    CONSTRAINT subscription_action_filter_check CHECK ((action_filter = ANY (ARRAY['*'::text, 'INSERT'::text, 'UPDATE'::text, 'DELETE'::text])))
);


ALTER TABLE realtime.subscription OWNER TO supabase_realtime_admin;

--
-- Name: subscription_id_seq; Type: SEQUENCE; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE realtime.subscription ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME realtime.subscription_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: bucket_lifecycle_states; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.bucket_lifecycle_states (
    bucket_id text NOT NULL,
    generation uuid,
    next_run_at timestamp with time zone,
    claim_id uuid,
    claim_until timestamp with time zone,
    continuation jsonb,
    last_started_at timestamp with time zone,
    last_completed_at timestamp with time zone,
    last_success_at timestamp with time zone,
    last_result jsonb,
    failure_count integer DEFAULT 0 NOT NULL,
    last_error jsonb,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT bucket_lifecycle_continuation_object_check CHECK (((continuation IS NULL) OR (jsonb_typeof(continuation) = 'object'::text))),
    CONSTRAINT bucket_lifecycle_failure_count_check CHECK ((failure_count >= 0)),
    CONSTRAINT bucket_lifecycle_last_result_object_check CHECK (((last_result IS NULL) OR (jsonb_typeof(last_result) = 'object'::text))),
    CONSTRAINT bucket_lifecycle_recovery_due_check CHECK (((next_run_at IS NOT NULL) OR (NOT jsonb_path_exists(COALESCE(continuation, '{}'::jsonb), '$."batch"."inFlight"'::jsonpath))))
);


ALTER TABLE storage.bucket_lifecycle_states OWNER TO supabase_storage_admin;

--
-- Name: buckets; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.buckets (
    id text NOT NULL,
    name text NOT NULL,
    owner uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    public boolean DEFAULT false,
    avif_autodetection boolean DEFAULT false,
    file_size_limit bigint,
    allowed_mime_types text[],
    owner_id text,
    type storage.buckettype DEFAULT 'STANDARD'::storage.buckettype NOT NULL,
    versioning_status text DEFAULT 'DISABLED'::text NOT NULL,
    lifecycle_configuration jsonb,
    lifecycle_configuration_generation uuid,
    CONSTRAINT buckets_lifecycle_configuration_pair_check CHECK (((lifecycle_configuration IS NULL) = (lifecycle_configuration_generation IS NULL))),
    CONSTRAINT buckets_lifecycle_configuration_shape_check CHECK (((lifecycle_configuration IS NULL) OR ((jsonb_typeof(lifecycle_configuration) = 'object'::text) AND (lifecycle_configuration ? 'rules'::text) AND
CASE
    WHEN (jsonb_typeof((lifecycle_configuration -> 'rules'::text)) = 'array'::text) THEN ((jsonb_array_length((lifecycle_configuration -> 'rules'::text)) >= 1) AND (jsonb_array_length((lifecycle_configuration -> 'rules'::text)) <= 1000))
    ELSE false
END))),
    CONSTRAINT buckets_lifecycle_configuration_standard_only_check CHECK (((type = 'STANDARD'::storage.buckettype) OR ((lifecycle_configuration IS NULL) AND (lifecycle_configuration_generation IS NULL)))),
    CONSTRAINT buckets_versioning_standard_only_check CHECK (((type = 'STANDARD'::storage.buckettype) OR (versioning_status = 'DISABLED'::text))),
    CONSTRAINT buckets_versioning_status_check CHECK ((versioning_status = ANY (ARRAY['DISABLED'::text, 'ENABLED'::text, 'SUSPENDED'::text])))
);


ALTER TABLE storage.buckets OWNER TO supabase_storage_admin;

--
-- Name: COLUMN buckets.owner; Type: COMMENT; Schema: storage; Owner: supabase_storage_admin
--

COMMENT ON COLUMN storage.buckets.owner IS 'Field is deprecated, use owner_id instead';


--
-- Name: buckets_analytics; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.buckets_analytics (
    name text NOT NULL,
    type storage.buckettype DEFAULT 'ANALYTICS'::storage.buckettype NOT NULL,
    format text DEFAULT 'ICEBERG'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE storage.buckets_analytics OWNER TO supabase_storage_admin;

--
-- Name: buckets_vectors; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.buckets_vectors (
    id text NOT NULL,
    type storage.buckettype DEFAULT 'VECTOR'::storage.buckettype NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE storage.buckets_vectors OWNER TO supabase_storage_admin;

--
-- Name: lifecycle_abandoned_artifacts; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.lifecycle_abandoned_artifacts (
    bucket_id text NOT NULL,
    key text NOT NULL,
    name text NOT NULL,
    version text,
    attempted_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE storage.lifecycle_abandoned_artifacts OWNER TO supabase_storage_admin;

--
-- Name: migrations; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.migrations (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    hash character varying(40) NOT NULL,
    executed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE storage.migrations OWNER TO supabase_storage_admin;

--
-- Name: objects; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.objects (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    bucket_id text,
    name text,
    owner uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    last_accessed_at timestamp with time zone DEFAULT now(),
    metadata jsonb,
    path_tokens text[] GENERATED ALWAYS AS (string_to_array(name, '/'::text)) STORED,
    version text,
    owner_id text,
    user_metadata jsonb,
    archived_at timestamp with time zone,
    is_delete_marker boolean DEFAULT false NOT NULL,
    is_versioned boolean DEFAULT false NOT NULL
);


ALTER TABLE storage.objects OWNER TO supabase_storage_admin;

--
-- Name: COLUMN objects.owner; Type: COMMENT; Schema: storage; Owner: supabase_storage_admin
--

COMMENT ON COLUMN storage.objects.owner IS 'Field is deprecated, use owner_id instead';


--
-- Name: s3_multipart_uploads; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.s3_multipart_uploads (
    id text NOT NULL,
    in_progress_size bigint DEFAULT 0 NOT NULL,
    upload_signature text NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL COLLATE pg_catalog."C",
    version text NOT NULL,
    owner_id text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    user_metadata jsonb,
    metadata jsonb
);


ALTER TABLE storage.s3_multipart_uploads OWNER TO supabase_storage_admin;

--
-- Name: s3_multipart_uploads_parts; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.s3_multipart_uploads_parts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    upload_id text NOT NULL,
    size bigint DEFAULT 0 NOT NULL,
    part_number integer NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL COLLATE pg_catalog."C",
    etag text NOT NULL,
    owner_id text,
    version text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE storage.s3_multipart_uploads_parts OWNER TO supabase_storage_admin;

--
-- Name: vector_indexes; Type: TABLE; Schema: storage; Owner: supabase_storage_admin
--

CREATE TABLE storage.vector_indexes (
    id text DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL COLLATE pg_catalog."C",
    bucket_id text NOT NULL,
    data_type text NOT NULL,
    dimension integer NOT NULL,
    distance_metric text NOT NULL,
    metadata_configuration jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE storage.vector_indexes OWNER TO supabase_storage_admin;

--
-- Name: refresh_tokens id; Type: DEFAULT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.refresh_tokens ALTER COLUMN id SET DEFAULT nextval('auth.refresh_tokens_id_seq'::regclass);


--
-- Name: Company accountNumber; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Company" ALTER COLUMN "accountNumber" SET DEFAULT nextval('public."Company_accountNumber_seq"'::regclass);


--
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.audit_log_entries (instance_id, id, payload, created_at, ip_address) FROM stdin;
\.


--
-- Data for Name: custom_oauth_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.custom_oauth_providers (id, provider_type, identifier, name, client_id, client_secret, acceptable_client_ids, scopes, pkce_enabled, attribute_mapping, authorization_params, enabled, email_optional, issuer, discovery_url, skip_nonce_check, cached_discovery, discovery_cached_at, authorization_url, token_url, userinfo_url, jwks_uri, created_at, updated_at, custom_claims_allowlist, client_auth_method, client_assertion_audience) FROM stdin;
\.


--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.flow_state (id, user_id, auth_code, code_challenge_method, code_challenge, provider_type, provider_access_token, provider_refresh_token, created_at, updated_at, authentication_method, auth_code_issued_at, invite_token, referrer, oauth_client_state_id, linking_target_id, email_optional) FROM stdin;
\.


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at, id) FROM stdin;
\.


--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.instances (id, uuid, raw_base_config, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.mfa_amr_claims (session_id, created_at, updated_at, authentication_method, id) FROM stdin;
\.


--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.mfa_challenges (id, factor_id, created_at, verified_at, ip_address, otp_code, web_authn_session_data) FROM stdin;
\.


--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at, secret, phone, last_challenged_at, web_authn_credential, web_authn_aaguid, last_webauthn_challenge_data) FROM stdin;
\.


--
-- Data for Name: mfa_recovery_code_sets; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.mfa_recovery_code_sets (id, user_id, mfa_factor_id, failed_verification_count, verification_locked_until, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: mfa_recovery_codes; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.mfa_recovery_codes (id, mfa_recovery_code_set_id, code_hash, consumed_at, created_at) FROM stdin;
\.


--
-- Data for Name: oauth_authorizations; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.oauth_authorizations (id, authorization_id, client_id, user_id, redirect_uri, scope, state, resource, code_challenge, code_challenge_method, response_type, status, authorization_code, created_at, expires_at, approved_at, nonce) FROM stdin;
\.


--
-- Data for Name: oauth_client_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.oauth_client_states (id, provider_type, code_verifier, created_at) FROM stdin;
\.


--
-- Data for Name: oauth_clients; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.oauth_clients (id, client_secret_hash, registration_type, redirect_uris, grant_types, client_name, client_uri, logo_uri, created_at, updated_at, deleted_at, client_type, token_endpoint_auth_method) FROM stdin;
\.


--
-- Data for Name: oauth_consents; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.oauth_consents (id, user_id, client_id, scopes, granted_at, revoked_at) FROM stdin;
\.


--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.one_time_tokens (id, user_id, token_type, token_hash, relates_to, created_at, updated_at, expires_at, link_token_hash) FROM stdin;
\.


--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.refresh_tokens (instance_id, id, token, user_id, revoked, created_at, updated_at, parent, session_id) FROM stdin;
\.


--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.saml_providers (id, sso_provider_id, entity_id, metadata_xml, metadata_url, attribute_mapping, created_at, updated_at, name_id_format, dedicated_scope) FROM stdin;
\.


--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.saml_relay_states (id, sso_provider_id, request_id, for_email, redirect_to, created_at, updated_at, flow_state_id) FROM stdin;
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.schema_migrations (version) FROM stdin;
20171026211738
20171026211808
20171026211834
20180103212743
20180108183307
20180119214651
20180125194653
00
20210710035447
20210722035447
20210730183235
20210909172000
20210927181326
20211122151130
20211124214934
20211202183645
20220114185221
20220114185340
20220224000811
20220323170000
20220429102000
20220531120530
20220614074223
20220811173540
20221003041349
20221003041400
20221011041400
20221020193600
20221021073300
20221021082433
20221027105023
20221114143122
20221114143410
20221125140132
20221208132122
20221215195500
20221215195800
20221215195900
20230116124310
20230116124412
20230131181311
20230322519590
20230402418590
20230411005111
20230508135423
20230523124323
20230818113222
20230914180801
20231027141322
20231114161723
20231117164230
20240115144230
20240214120130
20240306115329
20240314092811
20240427152123
20240612123726
20240729123726
20240802193726
20240806073726
20241009103726
20250717082212
20250731150234
20250804100000
20250901200500
20250903112500
20250904133000
20250925093508
20251007112900
20251104100000
20251111201300
20251201000000
20260115000000
20260121000000
20260219120000
20260302000000
20260625000000
20260821000000
20260821010000
20260824000000
20260824000001
20260831180000
20260911120000
20261030120000
20261116120000
\.


--
-- Data for Name: scim_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.scim_tokens (id, sso_provider_id, token_hash, prefix, created_at, expires_at, revoked_at, last_used_at) FROM stdin;
\.


--
-- Data for Name: scim_users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.scim_users (id, sso_provider_id, user_id, resource, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.sessions (id, user_id, created_at, updated_at, factor_id, aal, not_after, refreshed_at, user_agent, ip, tag, oauth_client_id, refresh_token_hmac_key, refresh_token_counter, scopes) FROM stdin;
\.


--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.sso_domains (id, sso_provider_id, domain, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.sso_providers (id, resource_id, created_at, updated_at, disabled) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, invited_at, confirmation_token, confirmation_sent_at, recovery_token, recovery_sent_at, email_change_token_new, email_change, email_change_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, created_at, updated_at, phone, phone_confirmed_at, phone_change, phone_change_token, phone_change_sent_at, email_change_token_current, email_change_confirm_status, banned_until, reauthentication_token, reauthentication_sent_at, is_sso_user, deleted_at, is_anonymous) FROM stdin;
\.


--
-- Data for Name: webauthn_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.webauthn_challenges (id, user_id, challenge_type, session_data, created_at, expires_at) FROM stdin;
\.


--
-- Data for Name: webauthn_credentials; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

COPY auth.webauthn_credentials (id, user_id, credential_id, public_key, attestation_type, aaguid, sign_count, transports, backup_eligible, backed_up, friendly_name, created_at, updated_at, last_used_at) FROM stdin;
\.


--
-- Data for Name: AccountBoardColumn; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."AccountBoardColumn" (id, "ownerId", name, "normalizedName", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: AccountBoardPlacement; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."AccountBoardPlacement" (id, "ownerId", "companyId", "columnId") FROM stdin;
\.


--
-- Data for Name: Activity; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Activity" (id, type, subject, body, "leadId", "contactId", "userId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: AuditLog; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."AuditLog" (id, "actorId", action, entity, "entityId", metadata, "createdAt", "updatedAt") FROM stdin;
cmxegsomm000412smqzhlmrtu	cmwes1m7d0011yr41zz1fqw52	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-08 08:56:05.806	2026-12-08 08:56:05.806
cmxegswfc000612smis3tpo6f	cmwes1m7d0011yr41zz1fqw52	PATCH	CompaniesController	cmxegsmx1000212smbsgpkaxi	{"path": "/api/companies/cmxegsmx1000212smbsgpkaxi"}	2026-12-08 08:56:15.912	2026-12-08 08:56:15.912
cmxejhw0h0001ri8jj8u5k2vr	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-08 10:11:41.009	2026-12-08 10:11:41.009
cmxeji1wa0002ri8jjo63z9px	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-08 10:11:48.634	2026-12-08 10:11:48.634
cmxejid9g0004ri8j6qcp76lt	cmwes1hvm000xyr41nl7jskh5	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-08 10:12:03.364	2026-12-08 10:12:03.364
cmxejmcid0000ru22t81od1ga	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-08 10:15:09.013	2026-12-08 10:15:09.013
cmxekacnk00011bb03mmh3bln	cmwes1m7d0011yr41zz1fqw52	POST	CompaniesController	cmxegsmx1000212smbsgpkaxi	{"path": "/api/companies/cmxegsmx1000212smbsgpkaxi/archive"}	2026-12-08 10:33:48.944	2026-12-08 10:33:48.944
cmxel3gny0006zmt6bku2bki5	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 10:56:27.167	2026-12-08 10:56:27.167
cmxel3ht10009zmt6ishmbniu	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 10:56:28.646	2026-12-08 10:56:28.646
cmxel3i2j000bzmt6a43885ou	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 10:56:28.988	2026-12-08 10:56:28.988
cmxel3i5h000dzmt6epnul1gj	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 10:56:29.094	2026-12-08 10:56:29.094
cmxel3i8m000fzmt6rvsppo7e	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 10:56:29.207	2026-12-08 10:56:29.207
cmxel3ic0000hzmt6y50ejuto	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 10:56:29.329	2026-12-08 10:56:29.329
cmxel3k6z000lzmt65fpajkpn	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 10:56:31.739	2026-12-08 10:56:31.739
cmxel3koy000nzmt6z6bs5nka	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 10:56:32.387	2026-12-08 10:56:32.387
cmxel9vt8000pzmt66ut0qi2i	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:26.732	2026-12-08 11:01:26.732
cmxel9xfp000rzmt67dxpw38b	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:28.837	2026-12-08 11:01:28.837
cmxel9xsj000tzmt633f8ut0c	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:28.424	2026-12-08 11:01:28.424
cmxela3ww000vzmt62k1yikab	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:37.232	2026-12-08 11:01:37.232
cmxela47c000xzmt665zxqbzk	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:37.609	2026-12-08 11:01:37.609
cmxela4g9000zzmt6e4v0dgtq	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:37.929	2026-12-08 11:01:37.929
cmxela5af0011zmt6x390e9kh	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:39.015	2026-12-08 11:01:39.015
cmxela5o40013zmt686ev8s6w	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:39.509	2026-12-08 11:01:39.509
cmxela5rk0015zmt6j604k1pw	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:39.632	2026-12-08 11:01:39.632
cmxela88x0017zmt6xkujrada	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:42.849	2026-12-08 11:01:42.849
cmxelabag0019zmt6dci0oh8n	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:46.793	2026-12-08 11:01:46.793
cmxelafdh001bzmt6p8bsswan	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:52.085	2026-12-08 11:01:52.085
cmxelag91001dzmt64bzarjmd	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:01:53.107	2026-12-08 11:01:53.107
cmxeloz2p0001qgf4om4w8v7w	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:13:10.8	2026-12-08 11:13:10.8
cmxelp0q30003qgf4woej068l	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmwes1hvm000xyr41nl7jskh5	{"path": "/api/users/admin/cmwes1hvm000xyr41nl7jskh5"}	2026-12-08 11:13:12.939	2026-12-08 11:13:12.939
cmxelp2bb0005qgf4adiuu305	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxejh74r0007j9u63rfep4m8	{"path": "/api/users/admin/cmxejh74r0007j9u63rfep4m8"}	2026-12-08 11:13:14.999	2026-12-08 11:13:14.999
cmxelp3h60007qgf415qv1eh6	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmwes1hvm000xyr41nl7jskh5	{"path": "/api/users/admin/cmwes1hvm000xyr41nl7jskh5"}	2026-12-08 11:13:16.507	2026-12-08 11:13:16.507
cmxemaetc0001v0fogogwnk1k	cmwes1m7d0011yr41zz1fqw52	POST	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a/reset-password"}	2026-12-08 11:29:50.975	2026-12-08 11:29:50.975
cmxemao310003v0fogytne3js	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-08 11:30:02.989	2026-12-08 11:30:02.989
cmxembrdc0004v0fouht7r5yx	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-08 11:30:53.905	2026-12-08 11:30:53.905
cmxemkn1v0000btymaf5xy7j8	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-08 11:37:48.212	2026-12-08 11:37:48.212
cmxflf1q70001mzx13alzyoh7	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a"}	2026-12-09 03:53:13.852	2026-12-09 03:53:13.852
cmxflf66m0003mzx1i7ci7ag7	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a"}	2026-12-09 03:53:19.63	2026-12-09 03:53:19.63
cmxflf7f80005mzx1v7sbl60j	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a"}	2026-12-09 03:53:21.237	2026-12-09 03:53:21.237
cmxflf8r10007mzx1f68qs27e	cmwes1m7d0011yr41zz1fqw52	PATCH	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a"}	2026-12-09 03:53:22.958	2026-12-09 03:53:22.958
cmxflg2do0009mzx1myyld0ij	cmwes1m7d0011yr41zz1fqw52	POST	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a/reset-password"}	2026-12-09 03:54:01.356	2026-12-09 03:54:01.356
cmxflgpml000bmzx13c5325na	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 03:54:31.485	2026-12-09 03:54:31.485
cmxflh797000cmzx111aov7bm	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 03:54:54.332	2026-12-09 03:54:54.332
cmxflkdl1000hmzx1p9eqdhhd	cmxa8afz600167dmq8ts7bg9a	PATCH	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a"}	2026-12-09 03:57:22.501	2026-12-09 03:57:22.501
cmxflkf91000nmzx179tnq9os	cmxa8afz600167dmq8ts7bg9a	PATCH	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a"}	2026-12-09 03:57:24.661	2026-12-09 03:57:24.661
cmxflkfbt000pmzx1y7zm81m5	cmxa8afz600167dmq8ts7bg9a	PATCH	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a"}	2026-12-09 03:57:24.762	2026-12-09 03:57:24.762
cmxflkfgh000rmzx1lw3ag0r3	cmxa8afz600167dmq8ts7bg9a	PATCH	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a"}	2026-12-09 03:57:24.93	2026-12-09 03:57:24.93
cmxflkfi5000tmzx1saiug2ql	cmxa8afz600167dmq8ts7bg9a	PATCH	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a"}	2026-12-09 03:57:24.989	2026-12-09 03:57:24.989
cmxflkh0x000vmzx1o2nmuh6n	cmxa8afz600167dmq8ts7bg9a	PATCH	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a"}	2026-12-09 03:57:26.961	2026-12-09 03:57:26.961
cmxfmcrrg0016mzx1psns9b0e	cmxa8afz600167dmq8ts7bg9a	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-09 04:19:27.244	2026-12-09 04:19:27.244
cmxfoisug0003ver8ota4yric	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:20:07.817	2026-12-09 05:20:07.817
cmxfoiubd0007ver8lc795thi	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:20:09.721	2026-12-09 05:20:09.721
cmxfoitud0005ver851tg7ukc	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:20:09.109	2026-12-09 05:20:09.109
cmxfoiujq0009ver885w1jfr1	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:20:10.022	2026-12-09 05:20:10.022
cmxfoiuro000dver8hf3ajs00	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:20:10.309	2026-12-09 05:20:10.309
cmxfoiumq000bver8aq40x2lp	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:20:10.13	2026-12-09 05:20:10.13
cmxfoivmf000hver8xlrk23z2	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:20:11.415	2026-12-09 05:20:11.415
cmxfoivdp000fver8p880bg3a	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:20:11.102	2026-12-09 05:20:11.102
cmxfoj4b0000iver8vpp3p2li	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 05:20:22.668	2026-12-09 05:20:22.668
cmxfp7wth0001d3o20wbr5uwc	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:39:39.364	2026-12-09 05:39:39.364
cmxfped880000ac0iqglvurnj	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 05:44:40.568	2026-12-09 05:44:40.568
cmxfpfgy80002ac0i3crduwr1	cmwes1m7d0011yr41zz1fqw52	POST	UsersController	cmxa8afz600167dmq8ts7bg9a	{"path": "/api/users/admin/cmxa8afz600167dmq8ts7bg9a/reset-password"}	2026-12-09 05:45:32.048	2026-12-09 05:45:32.048
cmxfpflhy0004ac0intphdofw	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:45:37.942	2026-12-09 05:45:37.942
cmxfpgfsm0005ac0i73g2rvce	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 05:46:17.207	2026-12-09 05:46:17.207
cmxfpgtzy0007ac0ixp54o146	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:46:35.615	2026-12-09 05:46:35.615
cmxfpgui50009ac0i3nt6iwwf	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:46:36.269	2026-12-09 05:46:36.269
cmxfph8yx000aac0iwfnl8rum	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 05:46:55.018	2026-12-09 05:46:55.018
cmxfphf1e000cac0iq2g1kl8u	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:47:02.882	2026-12-09 05:47:02.882
cmxfpht26000dac0i66fmh0br	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 05:47:21.054	2026-12-09 05:47:21.054
cmxfpkmeb00012wsartztz14z	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:49:32.387	2026-12-09 05:49:32.387
cmxfpkuhr00022wsapc85p59x	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 05:49:42.88	2026-12-09 05:49:42.88
cmxfpkxc400042wsa3ikcfy0h	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 05:49:46.565	2026-12-09 05:49:46.565
cmxfpl8i200052wsa7xtb1gfw	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 05:50:01.034	2026-12-09 05:50:01.034
cmxfqomxi0005btymb5u21c0b	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-09 06:20:39.318	2026-12-09 06:20:39.318
cmxfqs2xc0007btymf94ie2xh	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxfqol9n0003btymjfa5q9u9	{"path": "/api/companies/cmxfqol9n0003btymjfa5q9u9"}	2026-12-09 06:23:20.016	2026-12-09 06:23:20.016
cmxfqsjjw0009btym3ygl5m56	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxfqol9n0003btymjfa5q9u9	{"path": "/api/companies/cmxfqol9n0003btymjfa5q9u9"}	2026-12-09 06:23:41.471	2026-12-09 06:23:41.471
cmxfqwkmm000ebtymeez1d8wb	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-09 06:26:49.582	2026-12-09 06:26:49.582
cmxfqyhij000jbtymi5frbu9e	cmxa7g48d0015psf61beusfe6	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-09 06:28:18.86	2026-12-09 06:28:18.86
cmxfqyr0d000lbtymtwtvvuf0	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxfqyfu5000hbtym8j1j13ji	{"path": "/api/companies/cmxfqyfu5000hbtym8j1j13ji"}	2026-12-09 06:28:31.166	2026-12-09 06:28:31.166
cmxfr5dgh000qbtym4kcqiyhb	cmxa7fxzl0011psf6l7xnhqp2	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-09 06:33:40.193	2026-12-09 06:33:40.193
cmxfr5jrt000sbtym2nol1a34	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxfqyfu5000hbtym8j1j13ji	{"path": "/api/companies/cmxfqyfu5000hbtym8j1j13ji"}	2026-12-09 06:33:48.377	2026-12-09 06:33:48.377
cmxfr67dk000ubtymqr5fecw1	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxfqyfu5000hbtym8j1j13ji	{"path": "/api/companies/cmxfqyfu5000hbtym8j1j13ji"}	2026-12-09 06:34:18.968	2026-12-09 06:34:18.968
cmxfr8bkn000wbtymfk2d1bmb	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxfqyfu5000hbtym8j1j13ji	{"path": "/api/companies/cmxfqyfu5000hbtym8j1j13ji"}	2026-12-09 06:35:57.72	2026-12-09 06:35:57.72
cmxfr92ao000ybtymr8erxrqz	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxfqyfu5000hbtym8j1j13ji	{"path": "/api/companies/cmxfqyfu5000hbtym8j1j13ji"}	2026-12-09 06:36:32.352	2026-12-09 06:36:32.352
cmxfr9ciq0010btymmxsuy607	cmxa7fxzl0011psf6l7xnhqp2	PATCH	CompaniesController	cmxfr5buc000obtymwrwj79e2	{"path": "/api/companies/cmxfr5buc000obtymwrwj79e2"}	2026-12-09 06:36:45.602	2026-12-09 06:36:45.602
cmxfr9yvy0012btymc53bq91l	cmxa7fxzl0011psf6l7xnhqp2	PATCH	CompaniesController	cmxfr5buc000obtymwrwj79e2	{"path": "/api/companies/cmxfr5buc000obtymwrwj79e2"}	2026-12-09 06:37:14.59	2026-12-09 06:37:14.59
cmxfra4eb0014btymqsa6hw2d	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxfqyfu5000hbtym8j1j13ji	{"path": "/api/companies/cmxfqyfu5000hbtym8j1j13ji"}	2026-12-09 06:37:21.731	2026-12-09 06:37:21.731
cmxfrhsh6001abtymbqo21eye	cmxa7fxzl0011psf6l7xnhqp2	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-09 06:43:19.53	2026-12-09 06:43:19.53
cmxfrhttu001ebtymj7pr6jhy	cmxa7g48d0015psf61beusfe6	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-09 06:43:21.282	2026-12-09 06:43:21.282
cmxfriyec001jbtymes9wydj5	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-09 06:44:13.86	2026-12-09 06:44:13.86
cmxfrk9uy001lbtymf1pewcnt	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxfriwsu001hbtymgp1rmb8t	{"path": "/api/companies/cmxfriwsu001hbtymgp1rmb8t"}	2026-12-09 06:45:15.371	2026-12-09 06:45:15.371
cmxfrkfk5001nbtymlnqtp2xo	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxfriwsu001hbtymgp1rmb8t	{"path": "/api/companies/cmxfriwsu001hbtymgp1rmb8t"}	2026-12-09 06:45:22.757	2026-12-09 06:45:22.757
cmxfrvuhe001sbtym5w5e46vp	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-09 06:54:15.314	2026-12-09 06:54:15.314
cmxfuoses001tbtyman9xnx4j	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 08:12:44.885	2026-12-09 08:12:44.885
cmxfv3qty001ybtymy6v5ot9p	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-09 08:24:22.679	2026-12-09 08:24:22.679
cmxfv4n050020btympvo2zycq	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxfv3p7h001wbtymy7c0v3e5	{"path": "/api/companies/cmxfv3p7h001wbtymy7c0v3e5"}	2026-12-09 08:25:04.373	2026-12-09 08:25:04.373
cmxfv4u1l0022btymxegshjdb	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxfv3p7h001wbtymy7c0v3e5	{"path": "/api/companies/cmxfv3p7h001wbtymy7c0v3e5"}	2026-12-09 08:25:13.498	2026-12-09 08:25:13.498
cmxg06uac0006yqfd444u5khz	cmxa8afz600167dmq8ts7bg9a	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-09 10:46:45.204	2026-12-09 10:46:45.204
cmxg06xt70008yqfd90s1sf9o	cmxa8afz600167dmq8ts7bg9a	PATCH	CompaniesController	cmxg06shb0004yqfd5ejhsv1q	{"path": "/api/companies/cmxg06shb0004yqfd5ejhsv1q"}	2026-12-09 10:46:49.771	2026-12-09 10:46:49.771
cmxg071zo000ayqfd2whgmy4x	cmxa8afz600167dmq8ts7bg9a	PATCH	CompaniesController	cmxg06shb0004yqfd5ejhsv1q	{"path": "/api/companies/cmxg06shb0004yqfd5ejhsv1q"}	2026-12-09 10:46:55.188	2026-12-09 10:46:55.188
cmxg0rqwm0004kq43iamkjeo5	cmxa8afz600167dmq8ts7bg9a	POST	TasksController	\N	{"path": "/api/tasks"}	2026-12-09 11:03:00.598	2026-12-09 11:03:00.598
cmxg0ty1x0006kq43vz044k2q	cmxa8afz600167dmq8ts7bg9a	PATCH	TasksController	cmxg0rpcu0002kq43mqr119p7	{"path": "/api/tasks/cmxg0rpcu0002kq43mqr119p7"}	2026-12-09 11:04:43.174	2026-12-09 11:04:43.174
cmxg0utaf0008kq43lx04jkkf	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 11:05:23.655	2026-12-09 11:05:23.655
cmxg0v2ed0009kq4300thhe92	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 11:05:35.461	2026-12-09 11:05:35.461
cmxg1949p0001buk9wyjme52k	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-09 11:16:31.067	2026-12-09 11:16:31.067
cmxg19mqm0002buk9biwmih36	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 11:16:55.006	2026-12-09 11:16:55.006
cmxg1btaf00002hz19omb43j9	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 11:18:36.808	2026-12-09 11:18:36.808
cmxg2gsz30000b48jh0p2lgfo	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 11:50:29.295	2026-12-09 11:50:29.295
cmxg2lvrd0002b48jrtijvxf0	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-09 11:54:26.185	2026-12-09 11:54:26.185
cmxh3maw10003b48jec824m25	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 05:10:31.585	2026-12-10 05:10:31.585
cmxh3t2190004b48jy5n4t74j	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 05:15:46.702	2026-12-10 05:15:46.702
cmxh3tcbk0005b48jqlgnmqk0	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 05:16:00.032	2026-12-10 05:16:00.032
cmxh3tln4000ab48jat0xzqck	cmxa7fzsj0012psf65fducbb9	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-10 05:16:12.113	2026-12-10 05:16:12.113
cmxh3vhtg000cb48j7gukju9b	cmxa7fzsj0012psf65fducbb9	PATCH	CompaniesController	cmxh3tk0j0008b48jy09ekz5d	{"path": "/api/companies/cmxh3tk0j0008b48jy09ekz5d"}	2026-12-10 05:17:40.468	2026-12-10 05:17:40.468
cmxh3vvzz000eb48jikvr6jml	cmxa7fzsj0012psf65fducbb9	PATCH	CompaniesController	cmxh3tk0j0008b48jy09ekz5d	{"path": "/api/companies/cmxh3tk0j0008b48jy09ekz5d"}	2026-12-10 05:17:58.848	2026-12-10 05:17:58.848
cmxh3wsm7000jb48j9z7iejwf	cmxa7fxzl0011psf6l7xnhqp2	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-10 05:18:41.12	2026-12-10 05:18:41.12
cmxh3zooa000lb48jqbfreoev	cmxa7fxzl0011psf6l7xnhqp2	PATCH	CompaniesController	cmxh3wr05000hb48jwgc0j9nc	{"path": "/api/companies/cmxh3wr05000hb48jwgc0j9nc"}	2026-12-10 05:20:55.978	2026-12-10 05:20:55.978
cmxh40m81000qb48jgrlu29g2	cmxa7fzsj0012psf65fducbb9	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-10 05:21:39.457	2026-12-10 05:21:39.457
cmxh412m3000sb48jncs0r777	cmxa7fxzl0011psf6l7xnhqp2	PATCH	CompaniesController	cmxh3wr05000hb48jwgc0j9nc	{"path": "/api/companies/cmxh3wr05000hb48jwgc0j9nc"}	2026-12-10 05:22:00.699	2026-12-10 05:22:00.699
cmxh456jo000xb48jm5f81upo	cmxa7fxzl0011psf6l7xnhqp2	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-10 05:25:12.421	2026-12-10 05:25:12.421
cmxh4752a0012b48jofey50je	cmxa7fzsj0012psf65fducbb9	POST	DealsController	\N	{"path": "/api/deals"}	2026-12-10 05:26:43.81	2026-12-10 05:26:43.81
cmxh482ax0015b48jg03srsfg	cmxa7fzsj0012psf65fducbb9	PATCH	DealsController	cmxh473pt0010b48jygcbdn9k	{"path": "/api/deals/cmxh473pt0010b48jygcbdn9k"}	2026-12-10 05:27:26.89	2026-12-10 05:27:26.89
cmxh5pfay00031320woi3zg9z	cmxa8afz600167dmq8ts7bg9a	PATCH	DealsController	cmxh473pt0010b48jygcbdn9k	{"path": "/api/deals/cmxh473pt0010b48jygcbdn9k"}	2026-12-10 06:08:56.506	2026-12-10 06:08:56.506
cmxh5pgeb00051320hv4k58kz	cmxa8afz600167dmq8ts7bg9a	PATCH	DealsController	cmxh473pt0010b48jygcbdn9k	{"path": "/api/deals/cmxh473pt0010b48jygcbdn9k"}	2026-12-10 06:08:57.923	2026-12-10 06:08:57.923
cmxh6rirk00017f5z9tntdzri	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 06:38:33.92	2026-12-10 06:38:33.92
cmxh6rjst00037f5z6131x8wi	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 06:38:35.262	2026-12-10 06:38:35.262
cmxh6rr7000047f5zwij2x17u	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 06:38:44.844	2026-12-10 06:38:44.844
cmxh6xbuw0004b3pw07iiaui7	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 06:43:04.904	2026-12-10 06:43:04.904
cmxh6xcrr0006b3pwrr0ahe2e	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 06:43:06.088	2026-12-10 06:43:06.088
cmxh6xry00007b3pw5k4hfamh	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 06:43:25.753	2026-12-10 06:43:25.753
cmxh74p3i0002l85yla0d4ncd	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 06:48:48.654	2026-12-10 06:48:48.654
cmxh74pzn0004l85ypemzy5rs	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 06:48:49.811	2026-12-10 06:48:49.811
cmxh74q3n0006l85yd0vzl9gc	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 06:48:49.955	2026-12-10 06:48:49.955
cmxh74q7m0008l85yydtxa0j5	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 06:48:50.099	2026-12-10 06:48:50.099
cmxh74xlu0009l85y4z018ci4	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 06:48:59.682	2026-12-10 06:48:59.682
cmxh7cp4o0003og2cj5vv7kwl	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 06:55:01.944	2026-12-10 06:55:01.944
cmxh7cqd10005og2ctm3ccuzk	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 06:55:03.542	2026-12-10 06:55:03.542
cmxh7cvpn0006og2cigek7ypf	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 06:55:10.475	2026-12-10 06:55:10.475
cmxh7dn5c001bb48jqf3h3v5z	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-10 06:55:46.032	2026-12-10 06:55:46.032
cmxh7ej8w001db48jbe7ohe1q	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxh7dli80019b48jkh7sgicu	{"path": "/api/companies/cmxh7dli80019b48jkh7sgicu"}	2026-12-10 06:56:27.632	2026-12-10 06:56:27.632
cmxh7er8k001fb48j0hwlr2ui	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxh7dli80019b48jkh7sgicu	{"path": "/api/companies/cmxh7dli80019b48jkh7sgicu"}	2026-12-10 06:56:37.988	2026-12-10 06:56:37.988
cmxh7kopx001mb48j4v5vppqk	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-10 07:01:14.661	2026-12-10 07:01:14.661
cmxh7mfzt001rb48jiyrx5u77	cmxa7g17g0013psf620k532vx	POST	DealsController	\N	{"path": "/api/deals"}	2026-12-10 07:02:36.665	2026-12-10 07:02:36.665
cmxh7s55r001yb48jsgalv5ho	cmxa7g48d0015psf61beusfe6	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-10 07:07:02.56	2026-12-10 07:07:02.56
cmxh7u8iz0023b48jna4ppl4f	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-10 07:08:40.235	2026-12-10 07:08:40.235
cmxh7w3eq0025b48jl672m1dc	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxh7u69j0021b48jogd8nkpm	{"path": "/api/companies/cmxh7u69j0021b48jogd8nkpm"}	2026-12-10 07:10:06.914	2026-12-10 07:10:06.914
cmxh7wb6j0027b48j09txjs1y	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxh7u69j0021b48jogd8nkpm	{"path": "/api/companies/cmxh7u69j0021b48jogd8nkpm"}	2026-12-10 07:10:16.987	2026-12-10 07:10:16.987
cmxh7yad60029b48jnsqhxt62	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxh7s3j0001wb48jzudqqyzc	{"path": "/api/companies/cmxh7s3j0001wb48jzudqqyzc"}	2026-12-10 07:11:49.243	2026-12-10 07:11:49.243
cmxh7yozs002eb48jsxrarrpy	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-10 07:12:08.2	2026-12-10 07:12:08.2
cmxh7zgpx002hb48j7nn0y40e	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxh7s3j0001wb48jzudqqyzc	{"path": "/api/companies/cmxh7s3j0001wb48jzudqqyzc"}	2026-12-10 07:12:44.134	2026-12-10 07:12:44.134
cmxh84167002mb48jlbhf3cit	cmxa7g48d0015psf61beusfe6	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-10 07:16:17.264	2026-12-10 07:16:17.264
cmxh8avoe002rb48jqjty31is	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-10 07:21:36.734	2026-12-10 07:21:36.734
cmxh8cna8002tb48jr7lv2zke	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxh8atyy002pb48jifso84xn	{"path": "/api/companies/cmxh8atyy002pb48jifso84xn"}	2026-12-10 07:22:59.169	2026-12-10 07:22:59.169
cmxh8cttg002vb48jqrlqxmv3	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxh8atyy002pb48jifso84xn	{"path": "/api/companies/cmxh8atyy002pb48jifso84xn"}	2026-12-10 07:23:07.637	2026-12-10 07:23:07.637
cmxh8ew520030b48jsl72do66	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-10 07:24:43.959	2026-12-10 07:24:43.959
cmxh8lbwo0036b48jxg0icunb	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-10 07:29:44.329	2026-12-10 07:29:44.329
cmxh8m1bb0038b48jpeo2xclp	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxh8laa70034b48jpl35zhy6	{"path": "/api/companies/cmxh8laa70034b48jpl35zhy6"}	2026-12-10 07:30:17.256	2026-12-10 07:30:17.256
cmxh8m8c0003ab48jpl8qp71h	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxh8laa70034b48jpl35zhy6	{"path": "/api/companies/cmxh8laa70034b48jpl35zhy6"}	2026-12-10 07:30:26.352	2026-12-10 07:30:26.352
cmxh8qqnp00053u2nrj0gew9s	cmxa876od0018zm4js7i5yvii	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 07:33:56.724	2026-12-10 07:33:56.724
cmxh8rhv300063u2ns8ozx514	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 07:34:31.983	2026-12-10 07:34:31.983
cmxha0sgt0004zv6lg3mpl9os	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-10 08:09:45.245	2026-12-10 08:09:45.245
cmxha5ot30005zv6lom4jc7dm	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 08:13:33.652	2026-12-10 08:13:33.652
cmxhaeitc000azv6lr1h4rxks	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-10 08:20:25.92	2026-12-10 08:20:25.92
cmxhb4gsp000czv6ldod4deuc	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxhaeh6c0008zv6lazrfdpkg	{"path": "/api/companies/cmxhaeh6c0008zv6lazrfdpkg"}	2026-12-10 08:40:36.362	2026-12-10 08:40:36.362
cmxhb4n58000ezv6lrpc1x1yc	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxhaeh6c0008zv6lazrfdpkg	{"path": "/api/companies/cmxhaeh6c0008zv6lazrfdpkg"}	2026-12-10 08:40:44.589	2026-12-10 08:40:44.589
cmxhcyk4d00019xt2pqb69ooa	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 09:31:59.963	2026-12-10 09:31:59.963
cmxhcysbp00029xt2pip55vqa	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 09:32:10.597	2026-12-10 09:32:10.597
cmxhe3rkw000fzv6l8f1f1hii	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 10:04:02.528	2026-12-10 10:04:02.528
cmxhi30xf0000ktgd59ydiu0d	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-10 11:55:26.452	2026-12-10 11:55:26.452
cmxhi5ae80005ktgdsbqo70vt	cmxa7g48d0015psf61beusfe6	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-10 11:57:12.032	2026-12-10 11:57:12.032
cmxhi6n4j0007ktgdzwsoafiw	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxhi584e0003ktgd2vckk7xq	{"path": "/api/companies/cmxhi584e0003ktgd2vckk7xq"}	2026-12-10 11:58:15.188	2026-12-10 11:58:15.188
cmxhi7obi0009ktgd796ds89d	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxhi584e0003ktgd2vckk7xq	{"path": "/api/companies/cmxhi584e0003ktgd2vckk7xq"}	2026-12-10 11:59:03.391	2026-12-10 11:59:03.391
cmxhi9g8v000bktgdlm27rm0g	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxhi584e0003ktgd2vckk7xq	{"path": "/api/companies/cmxhi584e0003ktgd2vckk7xq"}	2026-12-10 12:00:26.239	2026-12-10 12:00:26.239
cmxhiclen000gktgd69t3ywle	cmxa7g48d0015psf61beusfe6	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-10 12:02:52.895	2026-12-10 12:02:52.895
cmxhifq50000lktgdxbn9xjp2	cmxa7g48d0015psf61beusfe6	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-10 12:05:18.997	2026-12-10 12:05:18.997
cmxhih8ij000nktgd5xb438f2	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxhifnnu000jktgdb074wdsx	{"path": "/api/companies/cmxhifnnu000jktgdb074wdsx"}	2026-12-10 12:06:29.322	2026-12-10 12:06:29.322
cmxhihkxq000pktgdoh3qzbi2	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxhifnnu000jktgdb074wdsx	{"path": "/api/companies/cmxhifnnu000jktgdb074wdsx"}	2026-12-10 12:06:45.434	2026-12-10 12:06:45.434
cmxhihxd8000rktgd854khh8k	cmxa7g48d0015psf61beusfe6	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-10 12:07:01.677	2026-12-10 12:07:01.677
cmxign85r000sktgdkd15v8sj	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-11 04:02:55.887	2026-12-11 04:02:55.887
cmxih1lr70001gjryydbmddpw	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-11 04:14:06.691	2026-12-11 04:14:06.691
cmxih1mgw0003gjryz5edoaae	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-11 04:14:07.616	2026-12-11 04:14:07.616
cmxih1mpi0005gjryywarx7jt	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-11 04:14:07.926	2026-12-11 04:14:07.926
cmxih1mv10007gjry154hdofc	cmwes1m7d0011yr41zz1fqw52	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-11 04:14:08.126	2026-12-11 04:14:08.126
cmxih27cf0008gjryp86iavru	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-11 04:14:34.671	2026-12-11 04:14:34.671
cmxihp9ll0001fx9ji3pwr94r	cmxa8afz600167dmq8ts7bg9a	PATCH	TasksController	cmxg0rpcu0002kq43mqr119p7	{"path": "/api/tasks/cmxg0rpcu0002kq43mqr119p7"}	2026-12-11 04:32:30.678	2026-12-11 04:32:30.678
cmxihpc7w0003fx9jeo719rh9	cmxa8afz600167dmq8ts7bg9a	PATCH	TasksController	cmxg0rpcu0002kq43mqr119p7	{"path": "/api/tasks/cmxg0rpcu0002kq43mqr119p7"}	2026-12-11 04:32:33.96	2026-12-11 04:32:33.96
cmxihqbtu0005fx9jew6dsqrw	cmxa8afz600167dmq8ts7bg9a	PATCH	TasksController	cmxg0rpcu0002kq43mqr119p7	{"path": "/api/tasks/cmxg0rpcu0002kq43mqr119p7"}	2026-12-11 04:33:20.227	2026-12-11 04:33:20.227
cmxihqe4b0007fx9jpqt3fsda	cmxa8afz600167dmq8ts7bg9a	PATCH	TasksController	cmxg0rpcu0002kq43mqr119p7	{"path": "/api/tasks/cmxg0rpcu0002kq43mqr119p7"}	2026-12-11 04:33:23.196	2026-12-11 04:33:23.196
cmxihqeqx0009fx9jyrqfdrpd	cmxa8afz600167dmq8ts7bg9a	PATCH	TasksController	cmxg0rpcu0002kq43mqr119p7	{"path": "/api/tasks/cmxg0rpcu0002kq43mqr119p7"}	2026-12-11 04:33:24.01	2026-12-11 04:33:24.01
cmxihqg4u000bfx9j3yf4wpfj	cmxa8afz600167dmq8ts7bg9a	PATCH	TasksController	cmxg0rpcu0002kq43mqr119p7	{"path": "/api/tasks/cmxg0rpcu0002kq43mqr119p7"}	2026-12-11 04:33:25.807	2026-12-11 04:33:25.807
cmxii2mxw00037grja2ti4kje	cmxa8afz600167dmq8ts7bg9a	PATCH	TasksController	cmxg0rpcu0002kq43mqr119p7	{"path": "/api/tasks/cmxg0rpcu0002kq43mqr119p7"}	2026-12-11 04:42:54.499	2026-12-11 04:42:54.499
cmxii2ow400057grjdlkgx9tc	cmxa8afz600167dmq8ts7bg9a	PATCH	TasksController	cmxg0rpcu0002kq43mqr119p7	{"path": "/api/tasks/cmxg0rpcu0002kq43mqr119p7"}	2026-12-11 04:42:57.029	2026-12-11 04:42:57.029
cmxii2rhk00077grjo32dalm8	cmxa8afz600167dmq8ts7bg9a	PATCH	TasksController	cmxg0rpcu0002kq43mqr119p7	{"path": "/api/tasks/cmxg0rpcu0002kq43mqr119p7"}	2026-12-11 04:43:00.392	2026-12-11 04:43:00.392
cmxiij4tr000xktgduzdggmpm	cmxa7g48d0015psf61beusfe6	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-11 04:55:44.176	2026-12-11 04:55:44.176
cmxiinhi20004fm6m05cfwnzc	cmxa7g48d0015psf61beusfe6	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-11 04:59:07.227	2026-12-11 04:59:07.227
cmxiiubvx0006fm6mcfqse90q	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxiinfuk0002fm6mskgeclox	{"path": "/api/companies/cmxiinfuk0002fm6mskgeclox"}	2026-12-11 05:04:26.541	2026-12-11 05:04:26.541
cmxiiv9nl0008fm6ml6y3m6vn	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxiinfuk0002fm6mskgeclox	{"path": "/api/companies/cmxiinfuk0002fm6mskgeclox"}	2026-12-11 05:05:10.305	2026-12-11 05:05:10.305
cmxiivrp3000afm6msmbz0gy2	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxiinfuk0002fm6mskgeclox	{"path": "/api/companies/cmxiinfuk0002fm6mskgeclox"}	2026-12-11 05:05:33.688	2026-12-11 05:05:33.688
cmxiiyhdh000ffm6m7scmlc52	cmxa7g48d0015psf61beusfe6	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-11 05:07:40.277	2026-12-11 05:07:40.277
cmxij2fue000kfm6mlq5pduo5	cmxa7g48d0015psf61beusfe6	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-11 05:10:44.919	2026-12-11 05:10:44.919
cmxij4tj0000mfm6m4fj96qmu	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxij2e89000ifm6m3hirom1m	{"path": "/api/companies/cmxij2e89000ifm6m3hirom1m"}	2026-12-11 05:12:35.87	2026-12-11 05:12:35.87
cmxij5dx4000ofm6mwdoy3e59	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxij2e89000ifm6m3hirom1m	{"path": "/api/companies/cmxij2e89000ifm6m3hirom1m"}	2026-12-11 05:13:02.389	2026-12-11 05:13:02.389
cmxij7usj000tfm6mmwls5723	cmxa7g48d0015psf61beusfe6	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-11 05:14:57.571	2026-12-11 05:14:57.571
cmxijbmp3000yfm6mfe766ajd	cmxa7g48d0015psf61beusfe6	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-11 05:17:53.703	2026-12-11 05:17:53.703
cmxijekoo0010fm6m0jf6anjg	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxijbl0j000wfm6m5bj5925d	{"path": "/api/companies/cmxijbl0j000wfm6m5bj5925d"}	2026-12-11 05:20:10.97	2026-12-11 05:20:10.97
cmxijf1l20012fm6mfj8nr493	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxijbl0j000wfm6m5bj5925d	{"path": "/api/companies/cmxijbl0j000wfm6m5bj5925d"}	2026-12-11 05:20:32.967	2026-12-11 05:20:32.967
cmxijjoli0017fm6mxevd7ftg	cmxa7g48d0015psf61beusfe6	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-11 05:24:09.414	2026-12-11 05:24:09.414
cmxijma8h001cfm6m3aruf2i7	cmxa7g48d0015psf61beusfe6	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-11 05:26:10.769	2026-12-11 05:26:10.769
cmxijnqks001efm6mbvs6dc7s	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxijm8lr001afm6mpoqmcqoh	{"path": "/api/companies/cmxijm8lr001afm6mpoqmcqoh"}	2026-12-11 05:27:18.605	2026-12-11 05:27:18.605
cmxijnxbe001gfm6mqwlwm20y	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxijm8lr001afm6mpoqmcqoh	{"path": "/api/companies/cmxijm8lr001afm6mpoqmcqoh"}	2026-12-11 05:27:27.338	2026-12-11 05:27:27.338
cmxijpl53001lfm6mwsfhydvq	cmxa7g48d0015psf61beusfe6	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-11 05:28:44.871	2026-12-11 05:28:44.871
cmxiju9mo001qfm6mys31bwfu	cmxa7g48d0015psf61beusfe6	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-11 05:32:23.232	2026-12-11 05:32:23.232
cmxijwcdb001sfm6mb7lj477d	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxiju80h001ofm6mzm9k7ofk	{"path": "/api/companies/cmxiju80h001ofm6mzm9k7ofk"}	2026-12-11 05:34:00.096	2026-12-11 05:34:00.096
cmxijwywj001ufm6makynevp0	cmxa7g48d0015psf61beusfe6	PATCH	CompaniesController	cmxiju80h001ofm6mzm9k7ofk	{"path": "/api/companies/cmxiju80h001ofm6mzm9k7ofk"}	2026-12-11 05:34:29.3	2026-12-11 05:34:29.3
cmxijzk8q001zfm6m2ow37ip2	cmxa7g48d0015psf61beusfe6	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-11 05:36:30.267	2026-12-11 05:36:30.267
cmximrozd000114470tecv5gb	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-11 06:54:22.008	2026-12-11 06:54:22.008
cmximrq2w00031447ri63g7mt	cmxa8afz600167dmq8ts7bg9a	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-11 06:54:23.432	2026-12-11 06:54:23.432
cmxims6il00041447b4c36vgv	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-11 06:54:44.733	2026-12-11 06:54:44.733
cmximsom000061447xfnithx0	cmxa7g2p70014psf6dou8pfzo	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-11 06:55:08.185	2026-12-11 06:55:08.185
cmximsudy00071447fc7vcwjt	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-11 06:55:15.671	2026-12-11 06:55:15.671
cmxincf380001fgawj1zcpnrx	cmxa7g48d0015psf61beusfe6	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-11 07:10:28.962	2026-12-11 07:10:28.962
cmxind3l00002fgawrlj94lgz	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-11 07:11:00.709	2026-12-11 07:11:00.709
cmxindhqu0004fgaw2o3xjk7v	cmxa7g48d0015psf61beusfe6	POST	AuthController	\N	{"path": "/api/auth/logout"}	2026-12-11 07:11:19.063	2026-12-11 07:11:19.063
cmxindqli0005fgawtpbe7y1j	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-11 07:11:30.534	2026-12-11 07:11:30.534
cmxjvswju0000tx6wrm8wymr3	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-12 03:55:01.194	2026-12-12 03:55:01.194
cmxjxvbkx0006tx6w4hunr5ou	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 04:52:53.217	2026-12-12 04:52:53.217
cmxjxw6cd0008tx6w8ib0666r	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxjxv9x40004tx6wj2zmogao	{"path": "/api/companies/cmxjxv9x40004tx6wj2zmogao"}	2026-12-12 04:53:33.086	2026-12-12 04:53:33.086
cmxjxwdjq000atx6wmcjhir1i	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxjxv9x40004tx6wj2zmogao	{"path": "/api/companies/cmxjxv9x40004tx6wj2zmogao"}	2026-12-12 04:53:42.422	2026-12-12 04:53:42.422
cmxjy0ed2000ftx6woekg4erq	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-12 04:56:50.102	2026-12-12 04:56:50.102
cmxjy5g13000ktx6wn145629m	cmxa7g17g0013psf620k532vx	POST	DealsController	\N	{"path": "/api/deals"}	2026-12-12 05:00:45.543	2026-12-12 05:00:45.543
cmxjymvol000ptx6wede51zt9	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 05:14:18.981	2026-12-12 05:14:18.981
cmxjz33ce000rtx6w5lqyj4l4	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxjymu0x000ntx6wsq27ms4y	{"path": "/api/companies/cmxjymu0x000ntx6wsq27ms4y"}	2026-12-12 05:26:55.407	2026-12-12 05:26:55.407
cmxjz39ri000ttx6wcv6myveo	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxjymu0x000ntx6wsq27ms4y	{"path": "/api/companies/cmxjymu0x000ntx6wsq27ms4y"}	2026-12-12 05:27:03.727	2026-12-12 05:27:03.727
cmxjz5so1000ytx6wvfienul8	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-12 05:29:01.537	2026-12-12 05:29:01.537
cmxjzc7zv0013tx6wm55rxlly	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 05:34:01.339	2026-12-12 05:34:01.339
cmxjzd2th0015tx6w31zcf9g5	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxjzc5j00011tx6w9sh1llqf	{"path": "/api/companies/cmxjzc5j00011tx6w9sh1llqf"}	2026-12-12 05:34:41.286	2026-12-12 05:34:41.286
cmxjzdh1r0017tx6wx5z3wtro	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxjzc5j00011tx6w9sh1llqf	{"path": "/api/companies/cmxjzc5j00011tx6w9sh1llqf"}	2026-12-12 05:34:59.728	2026-12-12 05:34:59.728
cmxjzg8680018tx6wg1e1u48r	\N	POST	AuthController	\N	{"path": "/api/auth/login"}	2026-12-12 05:37:08.192	2026-12-12 05:37:08.192
cmxjziht0001dtx6w0r3g2rcv	cmxa7fxzl0011psf6l7xnhqp2	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 05:38:53.988	2026-12-12 05:38:53.988
cmxjzk4d4001itx6w8yysqkq1	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-12 05:40:09.881	2026-12-12 05:40:09.881
cmxjzlhhk001mtx6wu8rieqsz	cmxa7fxzl0011psf6l7xnhqp2	PATCH	CompaniesController	cmxjzifcb001btx6wpp6fmd9i	{"path": "/api/companies/cmxjzifcb001btx6wpp6fmd9i"}	2026-12-12 05:41:13.544	2026-12-12 05:41:13.544
cmxjzozjg001rtx6wcs9qq3sv	cmxa7fxzl0011psf6l7xnhqp2	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-12 05:43:56.908	2026-12-12 05:43:56.908
cmxjzrc13001wtx6wbljke5rz	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 05:45:46.312	2026-12-12 05:45:46.312
cmxjzkq33001ktx6w9bzaci2v	cmxa7fxzl0011psf6l7xnhqp2	PATCH	CompaniesController	cmxjzifcb001btx6wpp6fmd9i	{"path": "/api/companies/cmxjzifcb001btx6wpp6fmd9i"}	2026-12-12 05:40:38.031	2026-12-12 05:40:38.031
cmxjzs7t3001ytx6waau4v6cl	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxjzrabr001utx6wlxgza5jx	{"path": "/api/companies/cmxjzrabr001utx6wlxgza5jx"}	2026-12-12 05:46:27.591	2026-12-12 05:46:27.591
cmxjzseyz0020tx6wf2piz034	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxjzrabr001utx6wlxgza5jx	{"path": "/api/companies/cmxjzrabr001utx6wlxgza5jx"}	2026-12-12 05:46:36.875	2026-12-12 05:46:36.875
cmxjzu4rl0025tx6w0wt535vl	cmxa7fxzl0011psf6l7xnhqp2	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 05:47:56.961	2026-12-12 05:47:56.961
cmxjzvhwx002atx6wsx8pf3aq	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-12 05:49:00.658	2026-12-12 05:49:00.658
cmxjzvx8s002ctx6wrafmzetc	cmxa7fxzl0011psf6l7xnhqp2	PATCH	CompaniesController	cmxjzu35n0023tx6wb7bvljy0	{"path": "/api/companies/cmxjzu35n0023tx6wb7bvljy0"}	2026-12-12 05:49:20.524	2026-12-12 05:49:20.524
cmxjzwlxt002etx6wvxpxak6w	cmxa7fxzl0011psf6l7xnhqp2	PATCH	CompaniesController	cmxjzu35n0023tx6wb7bvljy0	{"path": "/api/companies/cmxjzu35n0023tx6wb7bvljy0"}	2026-12-12 05:49:51.274	2026-12-12 05:49:51.274
cmxjzyrio002jtx6wymm1n9qt	cmxa7fxzl0011psf6l7xnhqp2	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-12 05:51:33.073	2026-12-12 05:51:33.073
cmxk03xtz002otx6ww6l7q200	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 05:55:34.535	2026-12-12 05:55:34.535
cmxk05bnp002qtx6wgd208mbp	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxk03vck002mtx6wp99khz5c	{"path": "/api/companies/cmxk03vck002mtx6wp99khz5c"}	2026-12-12 05:56:39.11	2026-12-12 05:56:39.11
cmxk05j1b002stx6wv3m3vud5	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxk03vck002mtx6wp99khz5c	{"path": "/api/companies/cmxk03vck002mtx6wp99khz5c"}	2026-12-12 05:56:48.672	2026-12-12 05:56:48.672
cmxk06lko002xtx6wxl4b24v9	cmxa7fxzl0011psf6l7xnhqp2	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 05:57:38.616	2026-12-12 05:57:38.616
cmxk081gq002ztx6wlrzilmdy	cmxa7fxzl0011psf6l7xnhqp2	PATCH	CompaniesController	cmxk06j3g002vtx6w68a2ol2h	{"path": "/api/companies/cmxk06j3g002vtx6w68a2ol2h"}	2026-12-12 05:58:45.867	2026-12-12 05:58:45.867
cmxk08gbb0031tx6w82wl2g9i	cmxa7fxzl0011psf6l7xnhqp2	PATCH	CompaniesController	cmxk06j3g002vtx6w68a2ol2h	{"path": "/api/companies/cmxk06j3g002vtx6w68a2ol2h"}	2026-12-12 05:59:05.111	2026-12-12 05:59:05.111
cmxk0bk340036tx6wkvr94g0d	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-12 06:01:29.969	2026-12-12 06:01:29.969
cmxk0c9e4003btx6wi8msc534	cmxa7fxzl0011psf6l7xnhqp2	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-12 06:02:02.633	2026-12-12 06:02:02.633
cmxk0rv84003htx6wmgrnqd3r	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 06:14:10.901	2026-12-12 06:14:10.901
cmxk0ttxj003jtx6wogqnqk54	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxk0rtct003ftx6wlrbs8hn4	{"path": "/api/companies/cmxk0rtct003ftx6wlrbs8hn4"}	2026-12-12 06:15:42.535	2026-12-12 06:15:42.535
cmxk0u6cr003ltx6w084eo8be	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxk0rtct003ftx6wlrbs8hn4	{"path": "/api/companies/cmxk0rtct003ftx6wlrbs8hn4"}	2026-12-12 06:15:58.635	2026-12-12 06:15:58.635
cmxk0vaac003qtx6wnicme7gg	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-12 06:16:50.388	2026-12-12 06:16:50.388
cmxk1j46s003vtx6wkve91s3m	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 06:35:22.229	2026-12-12 06:35:22.229
cmxk1l0qf003xtx6wv9niwcnd	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxk1j2jl003ttx6wu08ckfys	{"path": "/api/companies/cmxk1j2jl003ttx6wu08ckfys"}	2026-12-12 06:36:51.064	2026-12-12 06:36:51.064
cmxk1lk82003ztx6w2s0zfjj8	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxk1j2jl003ttx6wu08ckfys	{"path": "/api/companies/cmxk1j2jl003ttx6wu08ckfys"}	2026-12-12 06:37:16.19	2026-12-12 06:37:16.19
cmxk1nayj0044tx6wk1wupjtw	cmxa7g17g0013psf620k532vx	POST	ContactsController	\N	{"path": "/api/contacts"}	2026-12-12 06:38:37.628	2026-12-12 06:38:37.628
cmxk1rjp40049tx6wtovlt2ps	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 06:41:55.577	2026-12-12 06:41:55.577
cmxk1sdnd004btx6wtiv1ccdg	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxk1rh7a0047tx6wggwx20wf	{"path": "/api/companies/cmxk1rh7a0047tx6wggwx20wf"}	2026-12-12 06:42:34.393	2026-12-12 06:42:34.393
cmxk1sk1h004dtx6w4mh0wwov	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxk1rh7a0047tx6wggwx20wf	{"path": "/api/companies/cmxk1rh7a0047tx6wggwx20wf"}	2026-12-12 06:42:42.678	2026-12-12 06:42:42.678
cmxk2e7pv004itx6wo99xmcki	cmxa7g17g0013psf620k532vx	POST	CompaniesController	\N	{"path": "/api/companies"}	2026-12-12 06:59:33.139	2026-12-12 06:59:33.139
cmxk2f6v8004ktx6w0i9dvegj	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxk2e53o004gtx6wbtv18dln	{"path": "/api/companies/cmxk2e53o004gtx6wbtv18dln"}	2026-12-12 07:00:18.693	2026-12-12 07:00:18.693
cmxk2fhzr004mtx6w9imq49vo	cmxa7g17g0013psf620k532vx	PATCH	CompaniesController	cmxk2e53o004gtx6wbtv18dln	{"path": "/api/companies/cmxk2e53o004gtx6wbtv18dln"}	2026-12-12 07:00:33.111	2026-12-12 07:00:33.111
\.


--
-- Data for Name: Company; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Company" (id, name, industry, website, city, state, country, "createdAt", "updatedAt", regions, "parentCompanyId", "ownerId", "isArchived", phone, "annualRevenue", "companySize", "customerSince", "customerType", "targetAccount", "idealCustomerProfileTier", "numberOfBlockers", "numberOfBuyingRoleContacts", "numberOfDecisionMakers", "customFields", "domainName", "postalCode", "numberOfEmployees", "timeZone", description, "linkedinCompanyPage", "ownerName", "lifecycleStage", "accountSource", "gstNumber", "billingStreet", "billingCity", "billingState", "billingPostalCode", "billingCountry", "shippingStreet", "shippingCity", "shippingState", "shippingPostalCode", "shippingCountry", "shippingSameAsBilling", "marketType", "createdById", "accountNumber") FROM stdin;
cmxfv3p7h001wbtymy7c0v3e5	BIOSENS	Dealers	www.e-biosens.pl 	\N	\N	India	2026-12-09 08:24:20.573	2026-12-09 08:25:11.894	{}	\N	cmxa7g17g0013psf620k532vx	f	+48  222433787	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	2	\N	WAITING FOR FINAL CONFIRMATION ABOUT THE ORDER	\N	KOMAL THAKUR	Opportunity	Event	\N	Górczewska 216 	01-460 Warsaw	\N	216	India	Górczewska 216 	01-460 Warsaw		216	India	t	International	cmxa7g17g0013psf620k532vx	6
cmxegsmx1000212smbsgpkaxi	test	\N	\N	\N	\N	India	2026-12-08 08:56:03.589	2026-12-08 10:33:47.184	{}	\N	\N	t	\N	\N	\N	\N	B2C	f	\N	0	0	0	{}	\N	\N	\N	\N	\N	\N	Omsons Admin	Subscriber	\N	\N	\N	\N	\N	\N	India	\N	\N	\N	\N	India	f	\N	cmwes1m7d0011yr41zz1fqw52	1
cmxfqol9n0003btymjfa5q9u9	BDH MIDDLE EAST WLL	Dealers	bdhme.qa	\N	\N	India	2026-12-09 06:20:37.161	2026-12-09 06:23:39.866	{}	\N	cmxa7g17g0013psf620k532vx	f	+974  6627 6551	\N	\N	\N	B2C	f	\N	0	0	0	{}	\N	\N	1	\N	He is send the quotation waiting for the quotation	\N	KOMAL THAKUR	Lead	Event	\N	\N	DOHA	\N	32432	qatar		DOHA		32432	qatar	t	International	cmxa7g17g0013psf620k532vx	2
cmxfr5buc000obtymwrwj79e2	LIMELIGHT CHEMICALS LIMITED	\N	www.limelightchemicals.com	\N	\N	India	2026-12-09 06:33:38.1	2026-12-09 06:37:12.998	{}	\N	cmxa7fxzl0011psf6l7xnhqp2	f	+256 770521854	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+3	\N	\N	DINESH KAPIL	Other	Other	\N	 Kampala-Gayaza Road P.O BOX 200212, 	Kampala,	Kampala,	000000	Uganda	 Kampala-Gayaza Road P.O BOX 200212, 	Kampala,	Kampala,	000000	Uganda	t	\N	cmxa7fxzl0011psf6l7xnhqp2	4
cmxfqyfu5000hbtym8j1j13ji	Alchemy Arabia LLC	Others	www.alchemyarabia.com	\N	\N	India	2026-12-09 06:28:16.686	2026-12-09 06:37:20.136	{}	\N	cmxa7g48d0015psf61beusfe6	f	+968  99348696	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	 UTC+4	\N	\N	HIMANI BANSAL	Subscriber	Other	\N	\N	Muscat	\N	\N	Sultanate of Oman		Muscat			Sultanate of Oman	t	International	cmxa7g48d0015psf61beusfe6	3
cmxfriwsu001hbtymgp1rmb8t	RWTH Aachen University	R&D Lab	www.linkedin.com/in/kevin-synnatschke-4315b4132	\N	\N	India	2026-12-09 06:44:11.79	2026-12-09 06:45:21.152	{}	\N	cmxa7g17g0013psf620k532vx	f	+49  241 80-20275 	\N	\N	\N	B2C	f	\N	0	0	0	{}	\N	\N	1	\N	THEY ARE ASKING THE PRICES SHARED WITH THEM	\N	KOMAL THAKUR	Lead	Website	\N	52062 Aachen	Templergraben 	\N	\N	GERMANY	52062 Aachen	Templergraben 			GERMANY	t	International	cmxa7g17g0013psf620k532vx	5
cmxg06shb0004yqfd5ejhsv1q	test	\N	\N	\N	\N	India	2026-12-09 10:46:42.863	2026-12-09 10:46:53.35	{}	\N	cmxa8afz600167dmq8ts7bg9a	f	\N	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	\N	\N	\N	Hardik	Subscriber	\N	\N	\N	\N	\N	\N	India	\N	\N	\N	\N	India	f	\N	cmxa8afz600167dmq8ts7bg9a	7
cmxh3tk0j0008b48jy09ekz5d	SARL ESCLAB	Dealers	esclab-algerie.com	\N	\N	India	2026-12-10 05:16:10.003	2026-12-10 05:17:57.232	{}	\N	cmxa7fzsj0012psf65fducbb9	f	+213  30 18 14 24	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	\N	Our exclusive dealer and have new lead. Hold for Bank approval.	\N	POOJA BHARGAV	Customer	Event	\N	2eme etage 06000 Bejaia	Algerie	Algerie	06000	Algerie	2eme etage 06000 Bejaia	Algerie	Algerie	06000	Algerie	t	International	cmxa7fzsj0012psf65fducbb9	8
cmxh3wr05000hb48jwgc0j9nc	Nam Viet Scientific and Educational Equipment Co., Ltd.	Others	www,namvietlab.vn	\N	\N	India	2026-12-10 05:18:39.029	2026-12-10 05:21:59.069	{}	\N	cmxa7fxzl0011psf6l7xnhqp2	f	+84 385893841	\N	\N	\N	B2C	f	\N	0	0	0	{}	\N	\N	\N	IST/UTC+5:30	\N	\N	DINESH KAPIL	Other	Other	\N	Dinh Cong Street	Hanoi City	Dinh Cong Ward,	11717	Vietnam	Dinh Cong Street	Hanoi City	Dinh Cong Ward,	11717	Vietnam	t	International	cmxa7fxzl0011psf6l7xnhqp2	9
cmxh7dli80019b48jkh7sgicu	SANDRA CALLE ALANOCA	Dealers	\N	\N	\N	India	2026-12-10 06:55:43.901	2026-12-10 06:56:35.726	{}	\N	cmxa7g17g0013psf620k532vx	f	+59 1 72075939	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	HE WILL SEND THE ORDER NEW ORDER AND ASKING THE PRICES WAITING FOR THERE RESPONSE	\N	KOMAL THAKUR	Customer	Website	\N	CORNER AV.KM,7EI ALTO.	PAZ BOLIVIA	LA PAZ BOLIVIA	\N	BOLIVIA	CORNER AV.KM,7EI ALTO.	PAZ BOLIVIA	LA PAZ BOLIVIA		BOLIVIA	t	International	cmxa7g17g0013psf620k532vx	10
cmxh7u69j0021b48jogd8nkpm	ECOCHIMIE SRL	Dealers	https://ecochimie.md/	\N	\N	India	2026-12-10 07:08:37.303	2026-12-10 07:10:14.681	{}	\N	cmxa7g17g0013psf620k532vx	f	+373  600 37 711	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	THIS IS ALREADY GIVEN ORDER , SHARE THE DOCS WITH THEM WAITING FOR THE INVOICE AND DISPATCH IT SOON	\N	KOMAL THAKUR	Opportunity	Event	\N	Chisinau, Moldova Republic of	MD-2060 mun. 	MALDOVA	office 403	MALDOVA	Chisinau, Moldova Republic of	MD-2060 mun. 	MALDOVA	office 403	MALDOVA	t	International	cmxa7g17g0013psf620k532vx	12
cmxh7s3j0001wb48jzudqqyzc	Actinium Scientific & Laboratory Services	Others	www.Actinium-Ac.com	\N	\N	India	2026-12-10 07:07:00.445	2026-12-10 07:12:41.856	{}	\N	cmxa7g48d0015psf61beusfe6	f	+962 79 5026003	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+3	\N	\N	HIMANI BANSAL	Customer	Other	\N	\N	Amman	Amman	11821	Jordan		Amman	Amman	11821	Jordan	t	International	cmxa7g48d0015psf61beusfe6	11
cmxh8atyy002pb48jifso84xn	Mankor LLC	Dealers	https://mankor.ru/	\N	\N	India	2026-12-10 07:21:34.523	2026-12-10 07:23:06.023	{}	\N	cmxa7g17g0013psf620k532vx	f	7  3952 488 502	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	THEY ARE OUR EXISTING CUSTOM BUT THEY DID NOT SEND ANY ORDER NOW AND WAITING FOR THE NEW ENQUIRY (DUE TO WAR IN RUSSIA , THEY WILL BE WORK WITH US WITH OEM ORDER	\N	KOMAL THAKUR	Customer	Event	\N	 Irkutsk, Russia	RUSSIA	\N	380801001	RUSSIA	 Irkutsk, Russia	RUSSIA		380801001	RUSSIA	t	International	cmxa7g17g0013psf620k532vx	13
cmxh8laa70034b48jpl35zhy6	Sterling Pharmaceuticals Ltd	Dealers	http://www.sterlingpharma.co.uk	\N	\N	India	2026-12-10 07:29:42.223	2026-12-10 07:30:24.725	{}	\N	cmxa7g17g0013psf620k532vx	f	+91  0121 446 6113	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	HE SEND 2 PIECE ORDER TO US FOR THE GLASSWARE DRYER AND THEY ARE OK WITH THAT , AGAIN GET THE SMALL GLASSWARE ENQUIRY FROM HIM AND WAITING FOR THERE RESPONSE	www.linkedin.com/in/ac88	KOMAL THAKUR	Customer	Event	\N	385 Moseley Road	United Kingdom	United Kingdom	B12 9DD, 	India	385 Moseley Road	United Kingdom	United Kingdom	B12 9DD, 	India	t	International	cmxa7g17g0013psf620k532vx	14
cmxhaeh6c0008zv6lazrfdpkg	SYNERGY BIO	Dealers	WWW.SYNERGYBIO.LK	\N	\N	India	2026-12-10 08:20:23.796	2026-12-10 08:40:42.963	{}	\N	cmxa7g17g0013psf620k532vx	f	+94 764426210	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	He is send one order to us, and waiting for sarita holding	\N	KOMAL THAKUR	Customer	Event	\N	malabe factory,296/2d	sri lanka	sri lanka	296/2d	sri lanka	malabe factory,296/2d	sri lanka	sri lanka	296/2d	sri lanka	t	International	cmxa7g17g0013psf620k532vx	15
cmxhi584e0003ktgd2vckk7xq	THAWABAT-AL- MASAR Co	Others	\N	\N	\N	India	2026-12-10 11:57:09.086	2026-12-10 12:00:23.985	{}	\N	cmxa7g48d0015psf61beusfe6	f	+964 772 403 2225	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+3	\N	\N	HIMANI BANSAL	Customer	Other	\N	\N	BAGHDAD	BAGHDAD	00000	Iraq		BAGHDAD	BAGHDAD	00000	Iraq	t	International	cmxa7g48d0015psf61beusfe6	16
cmxhifnnu000jktgdb074wdsx	Fask kuwait Gen. Trad & Cont. Co..,	Others	\N	\N	\N	India	2026-12-10 12:05:15.641	2026-12-10 12:06:43.171	{}	\N	cmxa7g48d0015psf61beusfe6	f	+965 55383112	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+3	\N	\N	HIMANI BANSAL	Customer	Other	\N	\N	Hawally	Hawally	\N	Kuwait		Hawally	Hawally		Kuwait	t	International	cmxa7g48d0015psf61beusfe6	17
cmxiinfuk0002fm6mskgeclox	Astron Laboratory Services Co. W.L.L.	Others	www,astrongroup.com	\N	\N	India	2026-12-11 04:59:05.084	2026-12-11 05:05:32.071	{}	\N	cmxa7g48d0015psf61beusfe6	f	+973 35637394 	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+3	\N	\N	HIMANI BANSAL	Customer	Event	\N	\N	Ras Zuwayed	Ras Zuwayed	0952	Kingdom of Bahrain.		Ras Zuwayed	Ras Zuwayed	0952	Kingdom of Bahrain.	t	International	cmxa7g48d0015psf61beusfe6	18
cmxij2e89000ifm6m3hirom1m	Petra Tech	Others	www.petra-tech.com	\N	\N	India	2026-12-11 05:10:42.825	2026-12-11 05:13:00.632	{}	\N	cmxa7g48d0015psf61beusfe6	f	+964 77 74341702	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+3	\N	\N	HIMANI BANSAL	Customer	Event	\N	\N	\N	\N	\N	Iraq					Iraq	t	International	cmxa7g48d0015psf61beusfe6	19
cmxijbl0j000wfm6m5bj5925d	INTERMODAL SERVICES CO. WLL	Others	www.intermodalqatar.com	\N	\N	India	2026-12-11 05:17:51.524	2026-12-11 05:20:31.349	{}	\N	cmxa7g48d0015psf61beusfe6	f	+974 30110606	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+3	\N	\N	HIMANI BANSAL	Customer	Other	\N	\N	Doha	Doha	0000	Qatar		Doha	Doha	0000	Qatar	t	International	cmxa7g48d0015psf61beusfe6	20
cmxijm8lr001afm6mpoqmcqoh	HORIZON PHARMA DEVELOPERS	Others	www.horizonpharmalab.com	\N	\N	India	2026-12-11 05:26:08.655	2026-12-11 05:27:25.625	{}	\N	cmxa7g48d0015psf61beusfe6	f	+91 96526 27222	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	\N	\N	\N	HIMANI BANSAL	Customer	Other	\N	\N	Hyderabad	Telangana	500036	India		Hyderabad	Telangana	500036	India	t	International	cmxa7g48d0015psf61beusfe6	21
cmxiju80h001ofm6mzm9k7ofk	Parsa Science Emporium	Others	www.parsascienceemorium.com	\N	\N	India	2026-12-11 05:32:21.137	2026-12-11 05:34:27.666	{}	\N	cmxa7g48d0015psf61beusfe6	f	+977 9804213456 	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+5:45	\N	\N	HIMANI BANSAL	Customer	Other	\N	\N	Parsa	Birgunj	\N	Nepal		Parsa	Birgunj		Nepal	t	International	cmxa7g48d0015psf61beusfe6	22
cmxjxv9x40004tx6wj2zmogao	Drifton A/S	Dealers	https://drifton.dk/	\N	\N	India	2026-12-12 04:52:51.063	2026-12-12 04:53:40.8	{}	\N	cmxa7g17g0013psf620k532vx	f	 +45  3634 2713	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	6	\N	this is send by ravi sir, send the introduction to them and waiting for there response	\N	KOMAL THAKUR	Lead	Referral	\N	51 DK-2650	 Hvidovre Denmark	A/S Industriholmen 	\N	DENMARK	51 DK-2650	 Hvidovre Denmark	A/S Industriholmen 		DENMARK	t	International	cmxa7g17g0013psf620k532vx	23
cmxjymu0x000ntx6wsq27ms4y	Stakloduvač STAMIP	Dealers	https://stakloduvac.com/galerija/	\N	\N	India	2026-12-12 05:14:16.833	2026-12-12 05:27:02.031	{}	\N	cmxa7g17g0013psf620k532vx	f	+91 063297713	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	this details is send by ravi sir send the proposal to him waiting for there response	\N	KOMAL THAKUR	Lead	Website	\N	\N	\N	\N	\N	beograd					beograd	t	International	cmxa7g17g0013psf620k532vx	24
cmxjzc5j00011tx6w9sh1llqf	SUPERLAB	Dealers	https://www.super-lab.com/kontakt/	\N	\N	India	2026-12-12 05:33:58.14	2026-12-12 05:34:57.263	{}	\N	cmxa7g17g0013psf620k532vx	f	381  11 22 22 222	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	this client is send by ravi sir , send the proposal to them , waiting for there response	\N	KOMAL THAKUR	Lead	Website	\N	 Novi 	 Srbija 11070	serbia	11070	Beograd	 Novi 	 Srbija 11070	serbia	11070	Beograd	t	International	cmxa7g17g0013psf620k532vx	25
cmxjzifcb001btx6wpp6fmd9i	Chemhub Technologies INC.	Dealers	www.chemhub-tech.com 	\N	\N	India	2026-12-12 05:38:50.795	2026-12-12 05:41:11.914	{}	\N	cmxa7fxzl0011psf6l7xnhqp2	f	+63 (02) 8352-7912	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+8	\N	\N	DINESH KAPIL	Subscriber	Other	\N	Ph-8-A4,  San Juan	Cainta	Cainta 1900	1900	Philippines	Ph-8-A4,  San Juan	Cainta	Cainta 1900	1900	Philippines	t	International	cmxa7fxzl0011psf6l7xnhqp2	26
cmxjzrabr001utx6wlxgza5jx	LABMAN LDA	Dealers	https://labman.pt/	\N	\N	India	2026-12-12 05:45:44.199	2026-12-12 05:46:35.252	{}	\N	cmxa7g17g0013psf620k532vx	f	351  916 497 117	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	HE IS OUR CUSTOMER HE IS SENDING THE FIRST ORDER AND NOW SOME OF THE ITEMS ARE PENDING LIKE CENTRIFUGE TUBES	\N	KOMAL THAKUR	Customer	Event	\N	4430-662 Avintes - 	Portugal	Gondim, nº 11, 	4430-662	Portugal	4430-662 Avintes - 	Portugal	Gondim, nº 11, 	4430-662	Portugal	t	International	cmxa7g17g0013psf620k532vx	27
cmxjzu35n0023tx6wb7bvljy0	Perkins Laboratory Stores	Others	\N	\N	\N	India	2026-12-12 05:47:54.875	2026-12-12 05:49:48.672	{}	\N	cmxa7fxzl0011psf6l7xnhqp2	f	+256 773 083862	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+3	\N	\N	DINESH KAPIL	Subscriber	Other	\N	Plot 20 RENE PLAZA, Shop FF20, 	Kampala	Kampala	\N	Uganda	Plot 20 RENE PLAZA, Shop FF20, 	Kampala	Kampala		Uganda	t	International	cmxa7fxzl0011psf6l7xnhqp2	28
cmxk03vck002mtx6wp99khz5c	BeyanLab Laboratory	Dealers	https://www.beyanlab.com/tr	\N	\N	India	2026-12-12 05:55:31.316	2026-12-12 05:56:46.423	{}	\N	cmxa7g17g0013psf620k532vx	f	+90 553 184 15 96	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	he is meet us in Arab lab and they are send the order to us for hydrometer in OEM order	\N	KOMAL THAKUR	Customer	Event	\N	No: 49A/51A,17th Street, 	Istanbul	Co. Oruçreis Neighborhood, Giyimkent Site, 	49A/51A	turkey	No: 49A/51A,17th Street, 	Istanbul	Co. Oruçreis Neighborhood, Giyimkent Site, 	49A/51A	turkey	t	International	cmxa7g17g0013psf620k532vx	29
cmxk06j3g002vtx6w68a2ol2h	SONG GIA EQUIPMENT TECHNIQUE CO., LTD	Others	www.https://songgiafilter.vn/	\N	\N	India	2026-12-12 05:57:35.404	2026-12-12 05:59:02.863	{}	\N	cmxa7fxzl0011psf6l7xnhqp2	f	+84 28-54318183	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	\N	GMT+7	\N	\N	DINESH KAPIL	Subscriber	Other	\N	Binh Hung Commune, Trung Sơn Residential Area,	Ho Chi Minh City	Ho Chi Minh City	\N	VIETNAM 	Binh Hung Commune, Trung Sơn Residential Area,	Ho Chi Minh City	Ho Chi Minh City		VIETNAM 	t	International	cmxa7fxzl0011psf6l7xnhqp2	30
cmxk0rtct003ftx6wlrbs8hn4	CRYSTAL CORE TRADING QATAR	Chemical	CCTQA.COM	\N	\N	India	2026-12-12 06:14:08.474	2026-12-12 06:15:57.016	{}	\N	cmxa7g17g0013psf620k532vx	f	974  7771 8797	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	HE IS OUR EXISTING CUSTOMER SENDING SMALL ORDER WITH US, WAITING FOR THE PACKING LIST FROM THE PRODUCTION THEN I CAN DISPATCH THE GOODS ACCORDINGLY	\N	KOMAL THAKUR	Customer	Event	\N	SALWA RD.	DOHA	\N	\N	 Qatar	SALWA RD.	DOHA			 Qatar	t	International	cmxa7g17g0013psf620k532vx	31
cmxk1j2jl003ttx6wu08ckfys	INTERPLANT	Dealers	interplant ireland	\N	\N	India	2026-12-12 06:35:20.098	2026-12-12 06:37:13.935	{}	\N	cmxa7g17g0013psf620k532vx	f	353  87 948 5642	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	he is our existing customer and sending order yearly	\N	KOMAL THAKUR	Customer	Event	\N	Balbriggan, 	Co. Dublin, K32 K497	Stephenstown Ind Est, Balbriggan, 	\N	ireland	Balbriggan, 	Co. Dublin, K32 K497	Stephenstown Ind Est, Balbriggan, 		ireland	t	International	cmxa7g17g0013psf620k532vx	32
cmxk1rh7a0047tx6wggwx20wf	Aarhus University	Testing Lab	Aarhus University	\N	\N	India	2026-12-12 06:41:52.342	2026-12-12 06:42:41.064	{}	\N	cmxa7g17g0013psf620k532vx	f	\N	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	he is given very small order to us after that not get any response and doing follow up with them but not getting any response from it	\N	KOMAL THAKUR	Customer	Website	\N	 Aarhus University	Aarhus C Denmark	 Langelandsgade	 140 8000 	DENMARK	 Aarhus University	Aarhus C Denmark	 Langelandsgade	 140 8000 	DENMARK	t	International	cmxa7g17g0013psf620k532vx	33
cmxk2e53o004gtx6wbtv18dln	ACCULAB FRANCE	Chemical	www.acculabltd.com	\N	\N	India	2026-12-12 06:59:29.748	2026-12-12 07:00:30.618	{}	\N	cmxa7g17g0013psf620k532vx	f	+91 230 5793 5620	\N	\N	\N	B2B	f	\N	0	0	0	{}	\N	\N	1	\N	he is our customer he is sending the one order with us, but still not getting any response from them	\N	KOMAL THAKUR	Customer	Website	\N	Nouvelle-France.  	Mauritius	\N	\N	mauritius	Nouvelle-France.  	Mauritius			mauritius	t	International	cmxa7g17g0013psf620k532vx	34
\.


--
-- Data for Name: Contact; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Contact" (id, "firstName", "lastName", email, phone, title, "companyId", "createdAt", "updatedAt", "ownerId", "lifecycleStage", "leadStatus", "contactSource", "lastContactedAt", "nextFollowUpAt", department, "roleInPurchase", salutation, mobile, "reportsTo", "authorityLevel", description, "sameAsCompanyAddress", "mailingCountry", "mailingStreet", "mailingAddress2", "mailingCity", "mailingState", "mailingPostalCode") FROM stdin;
cmxijjnue0015fm6mdbaullvx	Sam	Manova	sam@intermodalqatar.com	+974 30110606	Sr. Manager Business Development	cmxijbl0j000wfm6m5bj5925d	2026-12-11 05:24:08.438	2026-12-11 05:24:08.438	cmxa7g48d0015psf61beusfe6	Customer	New	\N	\N	\N	Management	\N	Mr.	+974 30110606	\N	Medium	\N	t	India	\N	\N	\N	\N	\N
cmxijpkek001jfm6mdt1cg0wo	Syed Touseef	Ahmed	\N	+91 96526 27222	SCM	cmxijm8lr001afm6mpoqmcqoh	2026-12-11 05:28:43.916	2026-12-11 05:28:43.916	cmxa7g48d0015psf61beusfe6	Customer	New	\N	\N	\N	\N	\N	Mr.	+91 96526 27222	\N	Medium	\N	t	India	\N	\N	\N	\N	\N
cmxijzjhw001xfm6msma04a6g	Shashi Kumar	Shreewastwa	shashi4213456@gmail.com	+977 9804213456	Proprietor	cmxiju80h001ofm6mzm9k7ofk	2026-12-11 05:36:29.301	2026-12-11 05:36:29.301	cmxa7g48d0015psf61beusfe6	Customer	New	\N	\N	\N	Management	Decision Maker	Mr.	+977 9804213456	\N	Final Decision Maker	\N	t	India	\N	\N	\N	\N	\N
cmxjy0d80000dtx6wjkthpawi	Marianne	Bring	mb@drifton.dk	45 3634 2713	\N	cmxjxv9x40004tx6wj2zmogao	2026-12-12 04:56:48.624	2026-12-12 04:56:48.624	cmxa7g17g0013psf620k532vx	Lead	New	\N	\N	\N	SALES	\N	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxfmcqw20014mzx1ty4k65du	ram	sham	\N	\N	\N	\N	2026-12-09 04:19:26.114	2026-12-09 04:19:26.114	cmxa8afz600167dmq8ts7bg9a	Lead	New	\N	\N	\N	Sales	\N	\N	\N	\N	\N	\N	f	India	\N	\N	\N	\N	\N
cmxfqwjvq000cbtymi4v5mqmm	MANISH	CRASTA	sales@bdhme.qa	+974  6627 6551	EXECUTIVE	cmxfqol9n0003btymjfa5q9u9	2026-12-09 06:26:48.613	2026-12-09 06:26:48.613	cmxa7g17g0013psf620k532vx	Lead	New	\N	\N	\N	Purchase	Purchase Contact	Mr.	+91 6627 6551	\N	Medium	HE SEND SOME ITEMS BUT I SEND HIM THE CATALOGUE AND WAITING FOR THERE RESPONSE	f	QATAR	P.O. Box. 32432,	Doha Qatar	\N	\N	32432
cmxjz5rwq000wtx6wyc6l7hk8	stamip	beograd	stamip.beograd@gmail.com	063297713	\N	cmxjymu0x000ntx6wsq27ms4y	2026-12-12 05:29:00.554	2026-12-12 05:29:00.554	cmxa7g17g0013psf620k532vx	Lead	New	\N	\N	\N	director	owner	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxfrhrqk0017btymtxpiqs18	Kamugisha	Innocent	info@limelightchemicals.com	+256 770521854	Operation Manager	cmxfr5buc000obtymwrwj79e2	2026-12-09 06:43:18.572	2026-12-09 06:43:18.572	cmxa7fxzl0011psf6l7xnhqp2	Opportunity	Open	\N	\N	\N	General	\N	Ms.	+256 770521854	\N	Medium	\N	t	India	\N	\N	\N	\N	\N
cmxfrht3m001cbtymwwsmu52a	Nimisha	M	sales@alchemyarabia.com	+968 24234971	\N	cmxfqyfu5000hbtym8j1j13ji	2026-12-09 06:43:20.338	2026-12-09 06:43:20.338	cmxa7g48d0015psf61beusfe6	Opportunity	Open	\N	\N	\N	Sales	\N	Ms.	+968 99348696	\N	Medium	\N	t	\N	\N	\N	\N	\N	\N
cmxfrvtr3001qbtymmkrqck28	Dr. Kevin	Synnatschke	kevin.synnatschke@eld.rwth-aachen.de	+49  241 80-20275	CHAIRMEN	cmxfriwsu001hbtymgp1rmb8t	2026-12-09 06:54:14.368	2026-12-09 06:54:14.368	cmxa7g17g0013psf620k532vx	Lead	In progress	\N	\N	\N	Management	Decision Maker	Mr.	\N	\N	Low	SEND THE PRICES TO THEM WAITING FOR THERE RESPONSE	t	India	\N	\N	\N	\N	\N
cmxh40lgw000ob48jpleotvnh	Rami	Hassiba	r.hassiba@esclab-algerie.com	+213770561203	Charge of Import Duties	cmxh3tk0j0008b48jy09ekz5d	2026-12-10 05:21:38.48	2026-12-10 05:21:38.48	cmxa7fzsj0012psf65fducbb9	Lead	Proposal	\N	\N	\N	Import	Yes	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxh455t4000vb48jvrqeob6b	Lien Kim	Hanh	kinhdoanh1@namvietlab.vn	+84 385893841	Executive	cmxh3wr05000hb48jwgc0j9nc	2026-12-10 05:25:11.464	2026-12-10 05:25:11.464	cmxa7fxzl0011psf6l7xnhqp2	Lead	New	\N	\N	\N	Sales	\N	Ms.	+84 385893841	\N	Low	\N	t	India	\N	\N	\N	\N	\N
cmxh7kno6001kb48jycz9een3	SANDRA	BONNE	sandrabonecalle@gmail.com	+591 72075939	OWNER	cmxh7dli80019b48jkh7sgicu	2026-12-10 07:01:13.294	2026-12-10 07:01:13.294	cmxa7g17g0013psf620k532vx	Customer	New	\N	\N	\N	DIRECTOR	\N	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxh7yo9f002cb48jm2xsyqmi	VICTOR	DRONIC	import@ecochimie.md	+373 600 37 711	MANAGER	cmxh7u69j0021b48jogd8nkpm	2026-12-10 07:12:07.251	2026-12-10 07:12:07.251	cmxa7g17g0013psf620k532vx	Customer	Won	\N	\N	\N	IMPORT PURCHASE	\N	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxh840fn002kb48jxswq1cxv	Abdulfattah	Sawalmeh	Sales@Actinium-Ac.com	+962 6 5349393	Sales Team	cmxh7s3j0001wb48jzudqqyzc	2026-12-10 07:16:16.307	2026-12-10 07:16:16.307	cmxa7g48d0015psf61beusfe6	Customer	New	\N	\N	\N	Sales	\N	Mr.	+962  79 5026003	\N	Medium	\N	t	\N	\N	\N	\N	\N	\N
cmxh8eveg002yb48jl8ta1bkk	Ekaterina	Tarasova	snab@mankor.ru	+7 3952 488 502	PURCHASE	cmxh8atyy002pb48jifso84xn	2026-12-10 07:24:43	2026-12-10 07:24:43	cmxa7g17g0013psf620k532vx	Customer	Won	\N	\N	\N	OWNER	Leading Procurement Specialist	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxha0rp90002zv6lkcg76xkz	QAMAR	NAWAZ	Qamar@sterlingpharma.co.uk	0121 446 611	PURCHASE	cmxh8laa70034b48jpl35zhy6	2026-12-10 08:09:44.254	2026-12-10 08:09:44.254	cmxa7g17g0013psf620k532vx	Customer	Won	\N	\N	\N	EXPORT	\N	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxhickdc000ektgdn079fn1j	Abdul	Rahman	\N	+964 77240322	Manager	cmxhi584e0003ktgd2vckk7xq	2026-12-10 12:02:51.552	2026-12-10 12:02:51.552	cmxa7g48d0015psf61beusfe6	Customer	New	\N	\N	\N	\N	\N	Mr.	+964 77240322	\N	\N	\N	t	India	\N	\N	\N	\N	\N
cmxiij3sd000vktgdnm2fwm0e	Rama	Subramanian	mani@faskkuwait.com	+965 55383112	Product Specialist - Chemist	cmxhifnnu000jktgdb074wdsx	2026-12-11 04:55:42.829	2026-12-11 04:55:42.829	cmxa7g48d0015psf61beusfe6	Customer	New	\N	\N	\N	Management	\N	Mr.	+965 55383112	\N	Medium	\N	t	India	\N	\N	\N	\N	\N
cmxiiygmj000dfm6m6e53caiz	Satya	Tayi	satya.tayi@astrongroup.com	+973 35637394	Head Of Testing Laboratories	cmxiinfuk0002fm6mskgeclox	2026-12-11 05:07:39.308	2026-12-11 05:07:39.308	cmxa7g48d0015psf61beusfe6	Customer	New	\N	\N	\N	Laboratory / R&D	\N	Mr.	+973 35637394	\N	\N	\N	t	\N	\N	\N	\N	\N	\N
cmxij7u1n000rfm6mtleq19m7	Ahmad	Sabbah	Ahmad.Sabbah@petra-tech.com	+964 77 74341702	Regional Sales & Service Ass. Manager	cmxij2e89000ifm6m3hirom1m	2026-12-11 05:14:56.603	2026-12-11 05:14:56.603	cmxa7g48d0015psf61beusfe6	Customer	New	\N	\N	\N	Stores	\N	Mr.	+964 77 74341702	\N	\N	\N	t	India	\N	\N	\N	\N	\N
cmxjzk3mf001gtx6wa4rvyq3z	superlab	\N	superlab@super-lab.com	\N	\N	cmxjzc5j00011tx6w9sh1llqf	2026-12-12 05:40:08.919	2026-12-12 05:40:08.919	cmxa7g17g0013psf620k532vx	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxjzoysl001ptx6w7qn2jkwt	CRISTINE FAITH	M. GARCIA	cristine.garcia@chemhub-tech.com	+63 (02) 8352-7912	Order Management Associate	cmxjzifcb001btx6wpp6fmd9i	2026-12-12 05:43:55.941	2026-12-12 05:43:55.941	cmxa7fxzl0011psf6l7xnhqp2	Lead	New	\N	\N	\N	General	\N	Ms.	\N	\N	\N	\N	t	\N	\N	\N	\N	\N	\N
cmxjzvh6c0028tx6w3i4mbhm3	DAVID	RODRIGUES	geral@labman.pt	351 916 497 117	PURCHASE	cmxjzrabr001utx6wlxgza5jx	2026-12-12 05:48:59.7	2026-12-12 05:48:59.7	cmxa7g17g0013psf620k532vx	Customer	Won	\N	\N	\N	ADMIN	YES	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxjzyqeh002htx6wq75kbhqc	Leonard	Lutaaya	perkstores2@gmail.com	\N	\N	cmxjzu35n0023tx6wb7bvljy0	2026-12-12 05:51:31.625	2026-12-12 05:51:31.625	cmxa7fxzl0011psf6l7xnhqp2	Lead	New	\N	\N	\N	\N	\N	Mr.	+256 776072245	\N	\N	\N	t	India	\N	\N	\N	\N	\N
cmxk0bj2c0034tx6w2bd9fije	SAMET	KAYA	info@beyanlab.com	90 553 184 15 96	PURCHASE	cmxk03vck002mtx6wp99khz5c	2026-12-12 06:01:28.645	2026-12-12 06:01:28.645	cmxa7g17g0013psf620k532vx	Customer	Qualified	\N	\N	\N	ADMIN	YES	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxk0c89d0039tx6wy2i6jo7x	Nguyen Huu	Tuoi	tuoinguyen@songgiafilter.vn	+84 +84-28-54318183	\N	cmxk06j3g002vtx6w68a2ol2h	2026-12-12 06:02:01.297	2026-12-12 06:02:01.297	cmxa7fxzl0011psf6l7xnhqp2	Lead	New	\N	\N	\N	\N	\N	Mr.	+84 +84-28-54318183	\N	\N	\N	t	India	\N	\N	\N	\N	\N
cmxk0v9jh003otx6wgxolq8nm	shinas	mithar	info@cctqa.com	974 7771 8797	purchase	cmxk0rtct003ftx6wlrbs8hn4	2026-12-12 06:16:49.42	2026-12-12 06:16:49.42	cmxa7g17g0013psf620k532vx	Customer	Won	\N	\N	\N	admin	yes	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
cmxk1n9tq0042tx6wdef02n0f	james	purdy	james@interplantireland.com	353 87 948 5642	owner	cmxk1j2jl003ttx6wu08ckfys	2026-12-12 06:38:36.158	2026-12-12 06:38:36.158	cmxa7g17g0013psf620k532vx	Customer	Won	\N	\N	\N	HEAD	YES	\N	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: Deal; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Deal" (id, name, pipeline, stage, amount, "closeDate", "dealType", priority, "ownerId", "contactId", "companyId", "lineItems", "createdAt", "updatedAt", "expectedCloseDate", "lastActivityAt", probability, "productCategory", "stageChangedAt", "pipelineId", "stageId") FROM stdin;
cmxh7memw001pb48jnwae995c	ALL GLASSWARE, PLASTICWARE, AND HEATING MANTLES	Sales Pipeline	New	30000.00	2026-12-15 00:00:00	Existing Business	MEDIUM	cmxa7g17g0013psf620k532vx	cmxh7kno6001kb48jycz9een3	cmxh7dli80019b48jkh7sgicu	[]	2026-12-10 07:02:34.903	2026-12-10 07:02:34.903	\N	\N	\N	\N	\N	cmvp4ke570005h7z5lm9dtcw9	cmvp4ke570006h7z5eeuy9u93
cmxh473pt0010b48jygcbdn9k	ESCLAB Glassware Order	Sales Pipeline	Quotation Sent	37221.00	2026-12-15 00:00:00	Existing Business	HIGH	cmxa7fzsj0012psf65fducbb9	cmxh40lgw000ob48jpleotvnh	cmxh3tk0j0008b48jy09ekz5d	[]	2026-12-10 05:26:42.065	2026-12-10 10:23:25.43	\N	\N	\N	\N	2026-12-10 06:08:56.001	cmvp4ke570005h7z5lm9dtcw9	cmvp4ke570006h7z5eeuy9u93
cmxjy5eo5000itx6wm6wtukq9	SEND PROPOSAL	Sales Pipeline	New	\N	2026-12-16 00:00:00	New Business	MEDIUM	cmxa7g17g0013psf620k532vx	cmxjy0d80000dtx6wjkthpawi	cmxjxv9x40004tx6wj2zmogao	[]	2026-12-12 05:00:43.781	2026-12-12 05:00:43.781	\N	\N	\N	\N	\N	cmvp4ke570005h7z5lm9dtcw9	cmvp4ke570006h7z5eeuy9u93
\.


--
-- Data for Name: Dealer; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Dealer" (id, code, name, region, city, state, "companyId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: FileAsset; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FileAsset" (id, filename, "mimeType", size, url, "leadId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: FollowUp; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FollowUp" (id, title, "dueAt", "completedAt", "leadId", "ownerId", "createdAt", "updatedAt", "companyId", "noteId", type) FROM stdin;
\.


--
-- Data for Name: IdempotencyRecord; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."IdempotencyRecord" (id, key, status, response, "createdAt", "updatedAt") FROM stdin;
cmxegsm2c000012smisg8jwb0	73866b27-08c3-454f-84a5-61be574cc07d	201	{"id": "cmxegsmx1000212smbsgpkaxi", "city": null, "name": "test", "deals": [], "owner": null, "phone": null, "state": null, "country": "India", "ownerId": null, "regions": [], "website": null, "contacts": [], "industry": null, "timeZone": null, "createdAt": "2026-12-08T08:56:03.589Z", "createdBy": {"id": "cmwes1m7d0011yr41zz1fqw52", "name": "Omsons Admin"}, "gstNumber": null, "ownerName": "Omsons Admin", "updatedAt": "2026-12-08T08:56:03.589Z", "domainName": null, "isArchived": false, "marketType": null, "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmwes1m7d0011yr41zz1fqw52", "description": null, "billingState": null, "customFields": {}, "customerType": "B2C", "shippingCity": null, "subCompanies": [], "accountNumber": 1, "accountSource": null, "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Subscriber", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-08 08:56:02.383	2026-12-08 08:56:05.255
cmxfmcqfm0012mzx19c6g0mad	3a9fbf0f-11ec-4a58-afb5-68e1772630de	201	{"id": "cmxfmcqw20014mzx1ty4k65du", "email": null, "phone": null, "title": null, "mobile": null, "ownerId": "cmxa8afz600167dmq8ts7bg9a", "lastName": "sham", "companyId": "seed-sub-company", "createdAt": "2026-12-09T04:19:26.114Z", "firstName": "ram", "reportsTo": null, "updatedAt": "2026-12-09T04:19:26.114Z", "department": "Sales", "leadStatus": "New", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Lead", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-09 04:19:25.409	2026-12-09 04:19:26.674
cmxfqoki00001btym75rxd1a4	1796797234929-d1hj5k0k875	201	{"id": "cmxfqol9n0003btymjfa5q9u9", "city": null, "name": "BDH MIDDLE EAST WLL", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "+974  6627 6551", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "bdhme.qa", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-09T06:20:37.161Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-09T06:20:37.161Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "He is send the quotation waiting for the quotation", "billingState": null, "customFields": {}, "customerType": "B2C", "shippingCity": null, "subCompanies": [], "accountNumber": 2, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Lead", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-09 06:20:36.073	2026-12-09 06:20:38.839
cmxfqwj4s000abtymbyut957n	1796797606438-7eczku1eawf	201	{"id": "cmxfqwjvq000cbtymi4v5mqmm", "email": "sales@bdhme.qa", "phone": "+974  6627 6551", "title": "EXECUTIVE", "mobile": "+91 6627 6551", "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "CRASTA", "companyId": "cmxfqol9n0003btymjfa5q9u9", "createdAt": "2026-12-09T06:26:48.613Z", "firstName": "MANISH", "reportsTo": null, "updatedAt": "2026-12-09T06:26:48.613Z", "department": "Purchase", "leadStatus": "New", "salutation": "Mr.", "description": "HE SEND SOME ITEMS BUT I SEND HIM THE CATALOGUE AND WAITING FOR THERE RESPONSE", "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": "P.O. Box. 32432,", "authorityLevel": "Medium", "lifecycleStage": "Lead", "mailingCountry": "QATAR", "nextFollowUpAt": null, "roleInPurchase": "Purchase Contact", "lastContactedAt": null, "mailingAddress2": "Doha Qatar", "mailingPostalCode": "32432", "sameAsCompanyAddress": false}	2026-12-09 06:26:47.55	2026-12-09 06:26:49.107
cmxfqyf3s000fbtymoqquhl1z	1796797694303-4vbnagzdauy	201	{"id": "cmxfqyfu5000hbtym8j1j13ji", "city": null, "name": "Alchemy Arabia", "deals": [], "owner": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "phone": null, "state": null, "country": "India", "ownerId": "cmxa7g48d0015psf61beusfe6", "regions": [], "website": null, "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-09T06:28:16.686Z", "createdBy": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "gstNumber": null, "ownerName": "HIMANI BANSAL", "updatedAt": "2026-12-09T06:28:16.686Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g48d0015psf61beusfe6", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 3, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Subscriber", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-09 06:28:15.736	2026-12-09 06:28:18.29
cmxg06ro60002yqfdgv5m0rzh	09e472b9-5979-45cd-8123-ea19a0a6e5ef	201	{"id": "cmxg06shb0004yqfd5ejhsv1q", "city": null, "name": "test", "deals": [], "owner": {"id": "cmxa8afz600167dmq8ts7bg9a", "name": "Hardik"}, "phone": null, "state": null, "country": "India", "ownerId": "cmxa8afz600167dmq8ts7bg9a", "regions": [], "website": null, "contacts": [], "industry": null, "timeZone": null, "createdAt": "2026-12-09T10:46:42.863Z", "createdBy": {"id": "cmxa8afz600167dmq8ts7bg9a", "name": "Hardik"}, "gstNumber": null, "ownerName": "Hardik", "updatedAt": "2026-12-09T10:46:42.863Z", "domainName": null, "isArchived": false, "marketType": null, "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa8afz600167dmq8ts7bg9a", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 7, "accountSource": null, "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Subscriber", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-09 10:46:41.814	2026-12-09 10:46:44.668
cmxfr5b3o000mbtym7bs25njn	1796798014240-g2y5hy4aypc	201	{"id": "cmxfr5buc000obtymwrwj79e2", "city": null, "name": "LIMELIGHT CHEMICALS LIMITED", "deals": [], "owner": {"id": "cmxa7fxzl0011psf6l7xnhqp2", "name": "DINESH KAPIL"}, "phone": "+256 770521854", "state": null, "country": "India", "ownerId": "cmxa7fxzl0011psf6l7xnhqp2", "regions": [], "website": "www.limelightchemicals.com", "contacts": [], "industry": null, "timeZone": null, "createdAt": "2026-12-09T06:33:38.100Z", "createdBy": {"id": "cmxa7fxzl0011psf6l7xnhqp2", "name": "DINESH KAPIL"}, "gstNumber": null, "ownerName": "DINESH KAPIL", "updatedAt": "2026-12-09T06:33:38.100Z", "domainName": null, "isArchived": false, "marketType": null, "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7fxzl0011psf6l7xnhqp2", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 4, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Other", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-09 06:33:37.046	2026-12-09 06:33:39.715
cmxfrhqzs0015btymc5jt56yc	1796798594225-tii3tmxfw9	201	{"id": "cmxfrhrqk0017btymtxpiqs18", "email": "info@limelightchemicals.com", "phone": "+256 770521854", "title": "Operation Manager", "mobile": "+256 770521854", "ownerId": "cmxa7fxzl0011psf6l7xnhqp2", "lastName": "Innocent", "companyId": "cmxfr5buc000obtymwrwj79e2", "createdAt": "2026-12-09T06:43:18.572Z", "firstName": "Kamugisha", "reportsTo": null, "updatedAt": "2026-12-09T06:43:18.572Z", "department": "General", "leadStatus": "Open", "salutation": "Ms.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": "Medium", "lifecycleStage": "Opportunity", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-09 06:43:17.027	2026-12-09 06:43:19.054
cmxfrhsd70018btymhga3a573	1796798597359-xuxnqx3rgkf	201	{"id": "cmxfrht3m001cbtymwwsmu52a", "email": "sales@alchemyarabia.com", "phone": "+968 24234971", "title": null, "mobile": "+968 99348696", "ownerId": "cmxa7g48d0015psf61beusfe6", "lastName": "M", "companyId": "cmxfqyfu5000hbtym8j1j13ji", "createdAt": "2026-12-09T06:43:20.338Z", "firstName": "Nimisha", "reportsTo": null, "updatedAt": "2026-12-09T06:43:20.338Z", "department": "Sales", "leadStatus": "Open", "salutation": "Ms.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": "Medium", "lifecycleStage": "Opportunity", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-09 06:43:18.819	2026-12-09 06:43:20.811
cmxfriw2r001fbtymsq7pzt0t	1796798644544-1sdny0819vvh	201	{"id": "cmxfriwsu001hbtymgp1rmb8t", "city": null, "name": "RWTH Aachen University", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "+49  241 80-20275 ", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "www.linkedin.com/in/kevin-synnatschke-4315b4132", "contacts": [], "industry": "R&D Lab", "timeZone": null, "createdAt": "2026-12-09T06:44:11.790Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-09T06:44:11.790Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "THEY ARE ASKING THE PRICES SHARED WITH THEM", "billingState": null, "customFields": {}, "customerType": "B2C", "shippingCity": null, "subCompanies": [], "accountNumber": 5, "accountSource": "Website", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Lead", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-09 06:44:10.758	2026-12-09 06:44:13.39
cmxfrvt0o001obtym3qj6lab5	1796799251645-7pcvcst1yw	201	{"id": "cmxfrvtr3001qbtymmkrqck28", "email": "kevin.synnatschke@eld.rwth-aachen.de", "phone": "+49  241 80-20275", "title": "CHAIRMEN", "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "Synnatschke", "companyId": "cmxfriwsu001hbtymgp1rmb8t", "createdAt": "2026-12-09T06:54:14.368Z", "firstName": "Dr. Kevin", "reportsTo": null, "updatedAt": "2026-12-09T06:54:14.368Z", "department": "Management", "leadStatus": "In progress", "salutation": "Mr.", "description": "SEND THE PRICES TO THEM WAITING FOR THERE RESPONSE", "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": "Low", "lifecycleStage": "Lead", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": "Decision Maker", "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-09 06:54:12.846	2026-12-09 06:54:14.842
cmxfv3ofw001ubtymb3zmni8i	1796804657666-esbt9ncuc5e	201	{"id": "cmxfv3p7h001wbtymy7c0v3e5", "city": null, "name": "BIOSENS", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "+48  222433787", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "www.e-biosens.pl ", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-09T08:24:20.573Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-09T08:24:20.573Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "WAITING FOR FINAL CONFIRMATION ABOUT THE ORDER", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 6, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Opportunity", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-09 08:24:19.01	2026-12-09 08:24:22.201
cmxg0ro2r0000kq43alehhvof	700e4780-c989-45df-9305-bb4bb1b5c2d8	201	{"id": "cmxg0rpcu0002kq43mqr119p7", "dueAt": "2026-12-09T11:04:00.000Z", "notes": null, "queue": null, "title": "testr", "doneAt": null, "leadId": null, "status": "TODO", "company": {"id": "cmxg06shb0004yqfd5ejhsv1q", "name": "test"}, "contact": null, "assignee": {"id": "cmxa8afz600167dmq8ts7bg9a", "name": "Hardik"}, "priority": null, "taskType": "TODO", "companyId": "cmxg06shb0004yqfd5ejhsv1q", "contactId": null, "createdAt": "2026-12-09T11:02:58.483Z", "updatedAt": "2026-12-09T11:02:58.483Z", "assigneeId": "cmxa8afz600167dmq8ts7bg9a", "reminderAt": "2026-12-09T11:04:00.000Z"}	2026-12-09 11:02:56.93	2026-12-09 11:03:00.071
cmxh3tj9w0006b48j1wr2ghrr	1796879764805-1fdeof2ev3s	201	{"id": "cmxh3tk0j0008b48jy09ekz5d", "city": null, "name": "SARL ESCLAB", "deals": [], "owner": {"id": "cmxa7fzsj0012psf65fducbb9", "name": "POOJA BHARGAV"}, "phone": "+213  30 18 14 24", "state": null, "country": "India", "ownerId": "cmxa7fzsj0012psf65fducbb9", "regions": [], "website": "esclab-algerie.com", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-10T05:16:10.003Z", "createdBy": {"id": "cmxa7fzsj0012psf65fducbb9", "name": "POOJA BHARGAV"}, "gstNumber": null, "ownerName": "POOJA BHARGAV", "updatedAt": "2026-12-10T05:16:10.003Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7fzsj0012psf65fducbb9", "description": "Our exclusive dealer and have new lead. Hold for Bank approval.", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 8, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-10 05:16:09.045	2026-12-10 05:16:11.636
cmxh3wq9p000fb48jgye4av7i	1796879914700-gaspzwjzxqj	201	{"id": "cmxh3wr05000hb48jwgc0j9nc", "city": null, "name": "Nam Viet Scientific and Educational Equipment Co., Ltd.", "deals": [], "owner": {"id": "cmxa7fxzl0011psf6l7xnhqp2", "name": "DINESH KAPIL"}, "phone": "+84 385893841", "state": null, "country": "India", "ownerId": "cmxa7fxzl0011psf6l7xnhqp2", "regions": [], "website": "www,namvietlab.vn", "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-10T05:18:39.029Z", "createdBy": {"id": "cmxa7fxzl0011psf6l7xnhqp2", "name": "DINESH KAPIL"}, "gstNumber": null, "ownerName": "DINESH KAPIL", "updatedAt": "2026-12-10T05:18:39.029Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7fxzl0011psf6l7xnhqp2", "description": null, "billingState": null, "customFields": {}, "customerType": "B2C", "shippingCity": null, "subCompanies": [], "accountNumber": 9, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Other", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-10 05:18:38.077	2026-12-10 05:18:40.644
cmxh40kpr000mb48j38e7gtsv	1796880092915-bvzd43qbife	201	{"id": "cmxh40lgw000ob48jpleotvnh", "email": "r.hassiba@esclab-algerie.com", "phone": "+213770561203", "title": "Charge of Import Duties", "mobile": null, "ownerId": "cmxa7fzsj0012psf65fducbb9", "lastName": "Hassiba", "companyId": "cmxh3tk0j0008b48jy09ekz5d", "createdAt": "2026-12-10T05:21:38.480Z", "firstName": "Rami", "reportsTo": null, "updatedAt": "2026-12-10T05:21:38.480Z", "department": "Import", "leadStatus": "Proposal", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Lead", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": "Yes", "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-10 05:21:37.504	2026-12-10 05:21:38.977
cmxh4552o000tb48jkbwum62u	1796880304820-ly5640zy3g	201	{"id": "cmxh455t4000vb48jvrqeob6b", "email": "kinhdoanh1@namvietlab.vn", "phone": "+84 385893841", "title": "Executive", "mobile": "+84 385893841", "ownerId": "cmxa7fxzl0011psf6l7xnhqp2", "lastName": "Hanh", "companyId": "cmxh3wr05000hb48jwgc0j9nc", "createdAt": "2026-12-10T05:25:11.464Z", "firstName": "Lien Kim", "reportsTo": null, "updatedAt": "2026-12-10T05:25:11.464Z", "department": "Sales", "leadStatus": "New", "salutation": "Ms.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": "Low", "lifecycleStage": "Lead", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-10 05:25:10.513	2026-12-10 05:25:11.944
cmxh472g9000yb48jhsxwn8h9	1796880396949-7lgdlolsaae	201	{"id": "cmxh473pt0010b48jygcbdn9k", "name": "ESCLAB Glassware Order", "owner": {"id": "cmxa7fzsj0012psf65fducbb9", "name": "POOJA BHARGAV", "email": "export@omsonsnsi.com", "phone": null, "isActive": true, "createdAt": "2026-12-05T09:23:12.367Z", "managerId": null, "updatedAt": "2026-12-10T05:10:31.094Z", "designation": null, "passwordHash": "$2b$12$CYnbokrb.Uv6UJShAkrEx.CN9M.X4UWCgFarBYE51TWpgU5FOEnVi", "sourceStaffId": null, "refreshTokenHash": "$2b$12$2mMKFP0fEJXpSwTlu6aAb.NGtdM/cAljVs9.WqnSpwv64cKbWS.zO"}, "stage": "New", "amount": "37221", "company": {"id": "cmxh3tk0j0008b48jy09ekz5d", "city": null, "name": "SARL ESCLAB", "phone": "+213  30 18 14 24", "state": null, "country": "India", "ownerId": "cmxa7fzsj0012psf65fducbb9", "regions": [], "website": "esclab-algerie.com", "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-10T05:16:10.003Z", "gstNumber": null, "ownerName": "POOJA BHARGAV", "updatedAt": "2026-12-10T05:17:57.232Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": "Algerie", "companySize": null, "createdById": "cmxa7fzsj0012psf65fducbb9", "description": "Our exclusive dealer and have new lead. Hold for Bank approval.", "billingState": "Algerie", "customFields": {}, "customerType": "B2B", "shippingCity": "Algerie", "accountNumber": 8, "accountSource": "Event", "annualRevenue": null, "billingStreet": "2eme etage 06000 Bejaia", "customerSince": null, "shippingState": "Algerie", "targetAccount": false, "billingCountry": "Algerie", "lifecycleStage": "Customer", "shippingStreet": "2eme etage 06000 Bejaia", "parentCompanyId": null, "shippingCountry": "Algerie", "numberOfBlockers": 0, "billingPostalCode": "06000", "numberOfEmployees": null, "shippingPostalCode": "06000", "linkedinCompanyPage": null, "shippingSameAsBilling": true, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}, "contact": {"id": "cmxh40lgw000ob48jpleotvnh", "email": "r.hassiba@esclab-algerie.com", "phone": "+213770561203", "title": "Charge of Import Duties", "mobile": null, "ownerId": "cmxa7fzsj0012psf65fducbb9", "lastName": "Hassiba", "companyId": "cmxh3tk0j0008b48jy09ekz5d", "createdAt": "2026-12-10T05:21:38.480Z", "firstName": "Rami", "reportsTo": null, "updatedAt": "2026-12-10T05:21:38.480Z", "department": "Import", "leadStatus": "Proposal", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Lead", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": "Yes", "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}, "ownerId": "cmxa7fzsj0012psf65fducbb9", "stageId": "cmvp4ke570006h7z5eeuy9u93", "dealType": "Existing Business", "pipeline": "Sales Pipeline", "priority": "HIGH", "closeDate": "2026-12-15T00:00:00.000Z", "companyId": "cmxh3tk0j0008b48jy09ekz5d", "contactId": "cmxh40lgw000ob48jpleotvnh", "createdAt": "2026-12-10T05:26:42.065Z", "lineItems": [], "updatedAt": "2026-12-10T05:26:42.065Z", "pipelineId": "cmvp4ke570005h7z5lm9dtcw9", "probability": null, "lastActivityAt": null, "stageChangedAt": null, "productCategory": null, "expectedCloseDate": null}	2026-12-10 05:26:40.426	2026-12-10 05:26:43.325
cmxh7dkrc0017b48j710vtc1c	1796885740047-ykfknhrhsk	201	{"id": "cmxh7dli80019b48jkh7sgicu", "city": null, "name": "SANDRA CALLE ALANOCA", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "+59 1 72075939", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": null, "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-10T06:55:43.901Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-10T06:55:43.901Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "HE WILL SEND THE ORDER NEW ORDER AND ASKING THE PRICES WAITING FOR THERE RESPONSE", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 10, "accountSource": "Website", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-10 06:55:42.936	2026-12-10 06:55:45.55
cmxh7kmmq001ib48jiu39wc97	1796886068076-932d521gbbk	201	{"id": "cmxh7kno6001kb48jycz9een3", "email": "sandrabonecalle@gmail.com", "phone": "+591 72075939", "title": "OWNER", "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "BONNE", "companyId": "cmxh7dli80019b48jkh7sgicu", "createdAt": "2026-12-10T07:01:13.294Z", "firstName": "SANDRA", "reportsTo": null, "updatedAt": "2026-12-10T07:01:13.294Z", "department": "DIRECTOR", "leadStatus": "New", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-10 07:01:11.955	2026-12-10 07:01:13.994
cmxh7mdaz001nb48julbsndqa	1796886151238-0nkwuyd3ghnh	201	{"id": "cmxh7memw001pb48jnwae995c", "name": "ALL GLASSWARE, PLASTICWARE, AND HEATING MANTLES", "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR", "email": "salesexport@omsonsnsi.com", "phone": null, "isActive": true, "createdAt": "2026-12-05T09:23:14.332Z", "managerId": null, "updatedAt": "2026-12-09T08:12:44.367Z", "designation": null, "passwordHash": "$2b$12$2VkkUjaj/6cb6APNjBHt2.0.kGQuPvl9Gcp4aYrMk6nopXe33ZxXC", "sourceStaffId": null, "refreshTokenHash": "$2b$12$Cv/N9Qm1WMHMUaAqeIRJUef4i39xeJecpBcL/gIFz3vOeB1dSY0TO"}, "stage": "New", "amount": "30000", "company": {"id": "cmxh7dli80019b48jkh7sgicu", "city": null, "name": "SANDRA CALLE ALANOCA", "phone": "+59 1 72075939", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": null, "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-10T06:55:43.901Z", "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-10T06:56:35.726Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": "PAZ BOLIVIA", "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "HE WILL SEND THE ORDER NEW ORDER AND ASKING THE PRICES WAITING FOR THERE RESPONSE", "billingState": "LA PAZ BOLIVIA", "customFields": {}, "customerType": "B2B", "shippingCity": "PAZ BOLIVIA", "accountNumber": 10, "accountSource": "Website", "annualRevenue": null, "billingStreet": "CORNER AV.KM,7EI ALTO.", "customerSince": null, "shippingState": "LA PAZ BOLIVIA", "targetAccount": false, "billingCountry": "BOLIVIA", "lifecycleStage": "Customer", "shippingStreet": "CORNER AV.KM,7EI ALTO.", "parentCompanyId": null, "shippingCountry": "BOLIVIA", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": 1, "shippingPostalCode": "", "linkedinCompanyPage": null, "shippingSameAsBilling": true, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}, "contact": {"id": "cmxh7kno6001kb48jycz9een3", "email": "sandrabonecalle@gmail.com", "phone": "+591 72075939", "title": "OWNER", "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "BONNE", "companyId": "cmxh7dli80019b48jkh7sgicu", "createdAt": "2026-12-10T07:01:13.294Z", "firstName": "SANDRA", "reportsTo": null, "updatedAt": "2026-12-10T07:01:13.294Z", "department": "DIRECTOR", "leadStatus": "New", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}, "ownerId": "cmxa7g17g0013psf620k532vx", "stageId": "cmvp4ke570006h7z5eeuy9u93", "dealType": "Existing Business", "pipeline": "Sales Pipeline", "priority": "MEDIUM", "closeDate": "2026-12-15T00:00:00.000Z", "companyId": "cmxh7dli80019b48jkh7sgicu", "contactId": "cmxh7kno6001kb48jycz9een3", "createdAt": "2026-12-10T07:02:34.903Z", "lineItems": [], "updatedAt": "2026-12-10T07:02:34.903Z", "pipelineId": "cmvp4ke570005h7z5lm9dtcw9", "probability": null, "lastActivityAt": null, "stageChangedAt": null, "productCategory": null, "expectedCloseDate": null}	2026-12-10 07:02:33.18	2026-12-10 07:02:36.17
cmxh7s2rz001ub48jknnroa1n	1796886417378-hxmn9fz58bi	201	{"id": "cmxh7s3j0001wb48jzudqqyzc", "city": null, "name": "Actinium Scientific & Laboratory Services", "deals": [], "owner": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "phone": "+962 79 5026003", "state": null, "country": "India", "ownerId": "cmxa7g48d0015psf61beusfe6", "regions": [], "website": "www.Actinium-Ac.com", "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-10T07:07:00.445Z", "createdBy": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "gstNumber": null, "ownerName": "HIMANI BANSAL", "updatedAt": "2026-12-10T07:07:00.445Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g48d0015psf61beusfe6", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 11, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-10 07:06:59.472	2026-12-10 07:07:02.064
cmxh7u58h001zb48jg0gyeerx	1796886512483-zbdvfaoe19	201	{"id": "cmxh7u69j0021b48jogd8nkpm", "city": null, "name": "ECOCHIMIE SRL", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "+373  600 37 711", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "https://ecochimie.md/", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-10T07:08:37.303Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-10T07:08:37.303Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "THIS IS ALREADY GIVEN ORDER , SHARE THE DOCS WITH THEM WAITING FOR THE INVOICE AND DISPATCH IT SOON", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 12, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Opportunity", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-10 07:08:35.97	2026-12-10 07:08:39.567
cmxh7ynj3002ab48jpn7t6vd6	1796886723403-4uputcg48s2	201	{"id": "cmxh7yo9f002cb48jm2xsyqmi", "email": "import@ecochimie.md", "phone": "+373 600 37 711", "title": "MANAGER", "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "DRONIC", "companyId": "cmxh7u69j0021b48jogd8nkpm", "createdAt": "2026-12-10T07:12:07.251Z", "firstName": "VICTOR", "reportsTo": null, "updatedAt": "2026-12-10T07:12:07.251Z", "department": "IMPORT PURCHASE", "leadStatus": "Won", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-10 07:12:06.303	2026-12-10 07:12:07.726
cmxh83zoz002ib48jrxhe429x	1796886973515-n53jfwt684	201	{"id": "cmxh840fn002kb48jxswq1cxv", "email": "Sales@Actinium-Ac.com", "phone": "+962 6 5349393", "title": "Sales Team", "mobile": "+962  79 5026003", "ownerId": "cmxa7g48d0015psf61beusfe6", "lastName": "Sawalmeh", "companyId": "cmxh7s3j0001wb48jzudqqyzc", "createdAt": "2026-12-10T07:16:16.307Z", "firstName": "Abdulfattah", "reportsTo": null, "updatedAt": "2026-12-10T07:16:16.307Z", "department": "Sales", "leadStatus": "New", "salutation": "Mr.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": "Medium", "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-10 07:16:15.348	2026-12-10 07:16:16.786
cmxjz5r4w000utx6wqjrgxdwp	1797053335787-m1867p1nepn	201	{"id": "cmxjz5rwq000wtx6wyc6l7hk8", "email": "stamip.beograd@gmail.com", "phone": "063297713", "title": null, "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "beograd", "companyId": "cmxjymu0x000ntx6wsq27ms4y", "createdAt": "2026-12-12T05:29:00.554Z", "firstName": "stamip", "reportsTo": null, "updatedAt": "2026-12-12T05:29:00.554Z", "department": "director", "leadStatus": "New", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Lead", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": "owner", "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-12 05:28:59.552	2026-12-12 05:29:01.048
cmxk0v8so003mtx6we8rcluv0	1797056204551-56quogjh6i3	201	{"id": "cmxk0v9jh003otx6wgxolq8nm", "email": "info@cctqa.com", "phone": "974 7771 8797", "title": "purchase", "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "mithar", "companyId": "cmxk0rtct003ftx6wlrbs8hn4", "createdAt": "2026-12-12T06:16:49.420Z", "firstName": "shinas", "reportsTo": null, "updatedAt": "2026-12-12T06:16:49.420Z", "department": "admin", "leadStatus": "Won", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": "yes", "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-12 06:16:48.456	2026-12-12 06:16:49.909
cmxh8at7x002nb48jb87zd3g3	1796887290431-ecrnqxc1727	201	{"id": "cmxh8atyy002pb48jifso84xn", "city": null, "name": "Mankor LLC", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "7  3952 488 502", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "https://mankor.ru/", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-10T07:21:34.523Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-10T07:21:34.523Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "THEY ARE OUR EXISTING CUSTOM BUT THEY DID NOT SEND ANY ORDER NOW AND WAITING FOR THE NEW ENQUIRY (DUE TO WAR IN RUSSIA , THEY WILL BE WORK WITH US WITH OEM ORDER", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 13, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-10 07:21:33.549	2026-12-10 07:21:36.156
cmxh8euo0002wb48jz1vobr0x	1796887478831-jsj3tm5pwa	201	{"id": "cmxh8eveg002yb48jl8ta1bkk", "email": "snab@mankor.ru", "phone": "+7 3952 488 502", "title": "PURCHASE", "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "Tarasova", "companyId": "cmxh8atyy002pb48jifso84xn", "createdAt": "2026-12-10T07:24:43.000Z", "firstName": "Ekaterina", "reportsTo": null, "updatedAt": "2026-12-10T07:24:43.000Z", "department": "OWNER", "leadStatus": "Won", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": "Leading Procurement Specialist", "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-10 07:24:42.049	2026-12-10 07:24:43.483
cmxh8l9jk0032b48jcn644pgf	1796887778404-cuuqgua8e0p	201	{"id": "cmxh8laa70034b48jpl35zhy6", "city": null, "name": "Sterling Pharmaceuticals Ltd", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "+91  0121 446 6113", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "http://www.sterlingpharma.co.uk", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-10T07:29:42.223Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-10T07:29:42.223Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "HE SEND 2 PIECE ORDER TO US FOR THE GLASSWARE DRYER AND THEY ARE OK WITH THAT , AGAIN GET THE SMALL GLASSWARE ENQUIRY FROM HIM AND WAITING FOR THERE RESPONSE", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 14, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": "www.linkedin.com/in/ac88", "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-10 07:29:41.265	2026-12-10 07:29:43.849
cmxha0qxv0000zv6l357gdltr	1796890180161-bapivsdyqju	201	{"id": "cmxha0rp90002zv6lkcg76xkz", "email": "Qamar@sterlingpharma.co.uk", "phone": "0121 446 611", "title": "PURCHASE", "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "NAWAZ", "companyId": "cmxh8laa70034b48jpl35zhy6", "createdAt": "2026-12-10T08:09:44.254Z", "firstName": "QAMAR", "reportsTo": null, "updatedAt": "2026-12-10T08:09:44.254Z", "department": "EXPORT", "leadStatus": "Won", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-10 08:09:43.268	2026-12-10 08:09:44.755
cmxhaegf80006zv6lpr5nkt2i	1796890819829-8k4uywzzdyt	201	{"id": "cmxhaeh6c0008zv6lazrfdpkg", "city": null, "name": "SYNERGY BIO", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "+94 764426210", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "WWW.SYNERGYBIO.LK", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-10T08:20:23.796Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-10T08:20:23.796Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "He is send one order to us, and waiting for sarita holding", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 15, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-10 08:20:22.82	2026-12-10 08:20:25.439
cmxhi572y0001ktgdx7yenqfd	1796903824720-s56z5ts7cf	201	{"id": "cmxhi584e0003ktgd2vckk7xq", "city": null, "name": "Thawabat Al Masar", "deals": [], "owner": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "phone": "+964 772 403 2225", "state": null, "country": "India", "ownerId": "cmxa7g48d0015psf61beusfe6", "regions": [], "website": null, "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-10T11:57:09.086Z", "createdBy": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "gstNumber": null, "ownerName": "HIMANI BANSAL", "updatedAt": "2026-12-10T11:57:09.086Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g48d0015psf61beusfe6", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 16, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-10 11:57:07.738	2026-12-10 11:57:11.362
cmxhicjun000cktgdzuq0pfav	1796904167624-tl2rgmqamuo	201	{"id": "cmxhickdc000ektgdn079fn1j", "email": null, "phone": "+964 77240322", "title": "Manager", "mobile": "+964 77240322", "ownerId": "cmxa7g48d0015psf61beusfe6", "lastName": "Rahman", "companyId": "cmxhi584e0003ktgd2vckk7xq", "createdAt": "2026-12-10T12:02:51.552Z", "firstName": "Abdul", "reportsTo": null, "updatedAt": "2026-12-10T12:02:51.552Z", "department": null, "leadStatus": "New", "salutation": "Mr.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-10 12:02:50.879	2026-12-10 12:02:52.229
cmxhifmf5000hktgdkzbx450s	1796904311112-t2co8peuct9	201	{"id": "cmxhifnnu000jktgdb074wdsx", "city": null, "name": "Fask kuwait Gen. Trad & Cont. Co..,", "deals": [], "owner": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "phone": "+965 55383112", "state": null, "country": "India", "ownerId": "cmxa7g48d0015psf61beusfe6", "regions": [], "website": null, "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-10T12:05:15.641Z", "createdBy": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "gstNumber": null, "ownerName": "HIMANI BANSAL", "updatedAt": "2026-12-10T12:05:15.641Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g48d0015psf61beusfe6", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 17, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-10 12:05:14.178	2026-12-10 12:05:18.267
cmxiij2qo000tktgdi70rkaqw	1796964932284-tomxj82ktv	201	{"id": "cmxiij3sd000vktgdnm2fwm0e", "email": "mani@faskkuwait.com", "phone": "+965 55383112", "title": "Product Specialist - Chemist", "mobile": "+965 55383112", "ownerId": "cmxa7g48d0015psf61beusfe6", "lastName": "Subramanian", "companyId": "cmxhifnnu000jktgdb074wdsx", "createdAt": "2026-12-11T04:55:42.829Z", "firstName": "Rama", "reportsTo": null, "updatedAt": "2026-12-11T04:55:42.829Z", "department": "Management", "leadStatus": "New", "salutation": "Mr.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": "Medium", "lifecycleStage": "Customer", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-11 04:55:41.472	2026-12-11 04:55:43.509
cmxiinf320000fm6mfarr9r9i	1796965142157-3lhlj7mq2eu	201	{"id": "cmxiinfuk0002fm6mskgeclox", "city": null, "name": "Astron Laboratory Services Co. W.L.L.", "deals": [], "owner": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "phone": "+973 35637394 ", "state": null, "country": "India", "ownerId": "cmxa7g48d0015psf61beusfe6", "regions": [], "website": "www,astrongroup.com", "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-11T04:59:05.084Z", "createdBy": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "gstNumber": null, "ownerName": "HIMANI BANSAL", "updatedAt": "2026-12-11T04:59:05.084Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g48d0015psf61beusfe6", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 18, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-11 04:59:04.093	2026-12-11 04:59:06.742
cmxiiyfva000bfm6munx5w3do	1796965649829-sb8vf13sd8	201	{"id": "cmxiiygmj000dfm6m6e53caiz", "email": "satya.tayi@astrongroup.com", "phone": "+973 35637394", "title": "Head Of Testing Laboratories", "mobile": "+973 35637394", "ownerId": "cmxa7g48d0015psf61beusfe6", "lastName": "Tayi", "companyId": "cmxiinfuk0002fm6mskgeclox", "createdAt": "2026-12-11T05:07:39.308Z", "firstName": "Satya", "reportsTo": null, "updatedAt": "2026-12-11T05:07:39.308Z", "department": "Laboratory / R&D", "leadStatus": "New", "salutation": "Mr.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-11 05:07:38.326	2026-12-11 05:07:39.796
cmxij2dhn000gfm6my6zoj7un	1796965838877-9338zm9or4d	201	{"id": "cmxij2e89000ifm6m3hirom1m", "city": null, "name": "Petra Tech", "deals": [], "owner": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "phone": "+964 77 74341702", "state": null, "country": "India", "ownerId": "cmxa7g48d0015psf61beusfe6", "regions": [], "website": "www.petra-tech.com", "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-11T05:10:42.825Z", "createdBy": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "gstNumber": null, "ownerName": "HIMANI BANSAL", "updatedAt": "2026-12-11T05:10:42.825Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g48d0015psf61beusfe6", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 19, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-11 05:10:41.867	2026-12-11 05:10:44.439
cmxij7tax000pfm6m3jfwanko	1796966094285-7mldp889dw	201	{"id": "cmxij7u1n000rfm6mtleq19m7", "email": "Ahmad.Sabbah@petra-tech.com", "phone": "+964 77 74341702", "title": "Regional Sales & Service Ass. Manager", "mobile": "+964 77 74341702", "ownerId": "cmxa7g48d0015psf61beusfe6", "lastName": "Sabbah", "companyId": "cmxij2e89000ifm6m3hirom1m", "createdAt": "2026-12-11T05:14:56.603Z", "firstName": "Ahmad", "reportsTo": null, "updatedAt": "2026-12-11T05:14:56.603Z", "department": "Stores", "leadStatus": "New", "salutation": "Mr.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-11 05:14:55.642	2026-12-11 05:14:57.091
cmxijjmn60013fm6mbeb4pip2	1796966640117-3hljdrk1wh5	201	{"id": "cmxijjnue0015fm6mdbaullvx", "email": "sam@intermodalqatar.com", "phone": "+974 30110606", "title": "Sr. Manager Business Development", "mobile": "+974 30110606", "ownerId": "cmxa7g48d0015psf61beusfe6", "lastName": "Manova", "companyId": "cmxijbl0j000wfm6m5bj5925d", "createdAt": "2026-12-11T05:24:08.438Z", "firstName": "Sam", "reportsTo": null, "updatedAt": "2026-12-11T05:24:08.438Z", "department": "Management", "leadStatus": "New", "salutation": "Mr.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": "Medium", "lifecycleStage": "Customer", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-11 05:24:06.883	2026-12-11 05:24:08.934
cmxijpk1c001hfm6mwgi0cubv	1796966922077-15xv8sxssd8	201	{"id": "cmxijpkek001jfm6mdt1cg0wo", "email": null, "phone": "+91 96526 27222", "title": "SCM", "mobile": "+91 96526 27222", "ownerId": "cmxa7g48d0015psf61beusfe6", "lastName": "Ahmed", "companyId": "cmxijm8lr001afm6mpoqmcqoh", "createdAt": "2026-12-11T05:28:43.916Z", "firstName": "Syed Touseef", "reportsTo": null, "updatedAt": "2026-12-11T05:28:43.916Z", "department": null, "leadStatus": "New", "salutation": "Mr.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": "Medium", "lifecycleStage": "Customer", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-11 05:28:43.44	2026-12-11 05:28:44.395
cmxiju79t001mfm6muujlu73c	1796967138973-qo7kbllhjh	201	{"id": "cmxiju80h001ofm6mzm9k7ofk", "city": null, "name": "Parsa Science Emporium", "deals": [], "owner": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "phone": "+977 9804213456 ", "state": null, "country": "India", "ownerId": "cmxa7g48d0015psf61beusfe6", "regions": [], "website": "www.parsascienceemorium.com", "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-11T05:32:21.137Z", "createdBy": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "gstNumber": null, "ownerName": "HIMANI BANSAL", "updatedAt": "2026-12-11T05:32:21.137Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g48d0015psf61beusfe6", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 22, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-11 05:32:20.177	2026-12-11 05:32:22.755
cmxijzir5001vfm6mk910ht15	1796967386925-kezen64u2mj	201	{"id": "cmxijzjhw001xfm6msma04a6g", "email": "shashi4213456@gmail.com", "phone": "+977 9804213456", "title": "Proprietor", "mobile": "+977 9804213456", "ownerId": "cmxa7g48d0015psf61beusfe6", "lastName": "Shreewastwa", "companyId": "cmxiju80h001ofm6mzm9k7ofk", "createdAt": "2026-12-11T05:36:29.301Z", "firstName": "Shashi Kumar", "reportsTo": null, "updatedAt": "2026-12-11T05:36:29.301Z", "department": "Management", "leadStatus": "New", "salutation": "Mr.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": "Final Decision Maker", "lifecycleStage": "Customer", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": "Decision Maker", "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-11 05:36:28.337	2026-12-11 05:36:29.785
cmxijbka2000ufm6mq441ox1e	1796966269484-jwvno7iqvf	201	{"id": "cmxijbl0j000wfm6m5bj5925d", "city": null, "name": "INTERMODAL SERVICES CO. WLL", "deals": [], "owner": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "phone": "+974 30110606", "state": null, "country": "India", "ownerId": "cmxa7g48d0015psf61beusfe6", "regions": [], "website": "www.intermodalqatar.com", "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-11T05:17:51.524Z", "createdBy": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "gstNumber": null, "ownerName": "HIMANI BANSAL", "updatedAt": "2026-12-11T05:17:51.524Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g48d0015psf61beusfe6", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 20, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-11 05:17:50.57	2026-12-11 05:17:53.133
cmxijm7v00018fm6mkqz9jefo	1796966766493-1z4cbp09ekf	201	{"id": "cmxijm8lr001afm6mpoqmcqoh", "city": null, "name": "HORIZON PHARMA DEVELOPERS", "deals": [], "owner": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "phone": "+91 96526 27222", "state": null, "country": "India", "ownerId": "cmxa7g48d0015psf61beusfe6", "regions": [], "website": "www.horizonpharmalab.com", "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-11T05:26:08.655Z", "createdBy": {"id": "cmxa7g48d0015psf61beusfe6", "name": "HIMANI BANSAL"}, "gstNumber": null, "ownerName": "HIMANI BANSAL", "updatedAt": "2026-12-11T05:26:08.655Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g48d0015psf61beusfe6", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 21, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-11 05:26:07.692	2026-12-11 05:26:10.289
cmxjxv95g0002tx6wwtf7pm43	1797051166651-2r6w2rxcdgc	201	{"id": "cmxjxv9x40004tx6wj2zmogao", "city": null, "name": "Drifton A/S", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": " +45  3634 2713", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "https://drifton.dk/", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-12T04:52:51.063Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-12T04:52:51.063Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "this is send by ravi sir, send the introduction to them and waiting for there response", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 23, "accountSource": "Referral", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Lead", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 04:52:50.069	2026-12-12 04:52:52.733
cmxjy0c3b000btx6w1oh35yab	1797051402403-po5k8z7mhhj	201	{"id": "cmxjy0d80000dtx6wjkthpawi", "email": "mb@drifton.dk", "phone": "45 3634 2713", "title": null, "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "Bring", "companyId": "cmxjxv9x40004tx6wj2zmogao", "createdAt": "2026-12-12T04:56:48.624Z", "firstName": "Marianne", "reportsTo": null, "updatedAt": "2026-12-12T04:56:48.624Z", "department": "SALES", "leadStatus": "New", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Lead", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-12 04:56:47.159	2026-12-12 04:56:49.369
cmxjy5dbx000gtx6w07g816h4	1797051639114-1cop18h52fk	201	{"id": "cmxjy5eo5000itx6wm6wtukq9", "name": "SEND PROPOSAL", "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR", "email": "salesexport@omsonsnsi.com", "phone": null, "isActive": true, "createdAt": "2026-12-05T09:23:14.332Z", "managerId": null, "updatedAt": "2026-12-12T03:55:00.488Z", "designation": null, "passwordHash": "$2b$12$2VkkUjaj/6cb6APNjBHt2.0.kGQuPvl9Gcp4aYrMk6nopXe33ZxXC", "sourceStaffId": null, "refreshTokenHash": "$2b$12$bOAEUsTJ2AdTxzUT.7gVFuMWLLl.IlKaXkwMeRXjdF33BSvI8NaUK"}, "stage": "New", "amount": null, "company": {"id": "cmxjxv9x40004tx6wj2zmogao", "city": null, "name": "Drifton A/S", "phone": " +45  3634 2713", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "https://drifton.dk/", "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-12T04:52:51.063Z", "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-12T04:53:40.800Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": " Hvidovre Denmark", "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "this is send by ravi sir, send the introduction to them and waiting for there response", "billingState": "A/S Industriholmen ", "customFields": {}, "customerType": "B2B", "shippingCity": " Hvidovre Denmark", "accountNumber": 23, "accountSource": "Referral", "annualRevenue": null, "billingStreet": "51 DK-2650", "customerSince": null, "shippingState": "A/S Industriholmen ", "targetAccount": false, "billingCountry": "DENMARK", "lifecycleStage": "Lead", "shippingStreet": "51 DK-2650", "parentCompanyId": null, "shippingCountry": "DENMARK", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": 6, "shippingPostalCode": "", "linkedinCompanyPage": null, "shippingSameAsBilling": true, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}, "contact": {"id": "cmxjy0d80000dtx6wjkthpawi", "email": "mb@drifton.dk", "phone": "45 3634 2713", "title": null, "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "Bring", "companyId": "cmxjxv9x40004tx6wj2zmogao", "createdAt": "2026-12-12T04:56:48.624Z", "firstName": "Marianne", "reportsTo": null, "updatedAt": "2026-12-12T04:56:48.624Z", "department": "SALES", "leadStatus": "New", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Lead", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}, "ownerId": "cmxa7g17g0013psf620k532vx", "stageId": "cmvp4ke570006h7z5eeuy9u93", "dealType": "New Business", "pipeline": "Sales Pipeline", "priority": "MEDIUM", "closeDate": "2026-12-16T00:00:00.000Z", "companyId": "cmxjxv9x40004tx6wj2zmogao", "contactId": "cmxjy0d80000dtx6wjkthpawi", "createdAt": "2026-12-12T05:00:43.781Z", "lineItems": [], "updatedAt": "2026-12-12T05:00:43.781Z", "pipelineId": "cmvp4ke570005h7z5lm9dtcw9", "probability": null, "lastActivityAt": null, "stageChangedAt": null, "productCategory": null, "expectedCloseDate": null}	2026-12-12 05:00:42.046	2026-12-12 05:00:45.059
cmxjymt9z000ltx6w0tyzhnbk	1797052452134-d7384azuq2l	201	{"id": "cmxjymu0x000ntx6wsq27ms4y", "city": null, "name": "Stakloduvač STAMIP", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "+91 063297713", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "https://stakloduvac.com/galerija/", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-12T05:14:16.833Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-12T05:14:16.833Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "this details is send by ravi sir send the proposal to him waiting for there response", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 24, "accountSource": "Website", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Lead", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 05:14:15.863	2026-12-12 05:14:18.505
cmxjzc4ej000ztx6wtc8zg5bv	1797053631289-mkz5xnfgk0l	201	{"id": "cmxjzc5j00011tx6w9sh1llqf", "city": null, "name": "SUPERLAB", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "381  11 22 22 222", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "https://www.super-lab.com/kontakt/", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-12T05:33:58.140Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-12T05:33:58.140Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "this client is send by ravi sir , send the proposal to them , waiting for there response", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 25, "accountSource": "Website", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Lead", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 05:33:56.683	2026-12-12 05:34:00.608
cmxjzie7w0019tx6w4ooic24y	1797053926147-0hxx27oowt7c	201	{"id": "cmxjzifcb001btx6wpp6fmd9i", "city": null, "name": "Chemhub Technologies INC.", "deals": [], "owner": {"id": "cmxa7fxzl0011psf6l7xnhqp2", "name": "DINESH KAPIL"}, "phone": "+63 (02) 8352-7912", "state": null, "country": "India", "ownerId": "cmxa7fxzl0011psf6l7xnhqp2", "regions": [], "website": "www.chemhub-tech.com ", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-12T05:38:50.795Z", "createdBy": {"id": "cmxa7fxzl0011psf6l7xnhqp2", "name": "DINESH KAPIL"}, "gstNumber": null, "ownerName": "DINESH KAPIL", "updatedAt": "2026-12-12T05:38:50.795Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7fxzl0011psf6l7xnhqp2", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 26, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Subscriber", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 05:38:49.34	2026-12-12 05:38:53.262
cmxjzk2vq001etx6whoj8ov3l	1797054003785-30q2icumlmy	201	{"id": "cmxjzk3mf001gtx6wa4rvyq3z", "email": "superlab@super-lab.com", "phone": null, "title": null, "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": null, "companyId": "cmxjzc5j00011tx6w9sh1llqf", "createdAt": "2026-12-12T05:40:08.919Z", "firstName": "superlab", "reportsTo": null, "updatedAt": "2026-12-12T05:40:08.919Z", "department": null, "leadStatus": null, "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": null, "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-12 05:40:07.959	2026-12-12 05:40:09.401
cmxjzoy1p001ntx6wqpismn0h	1797054232116-bcklkttwyu4	201	{"id": "cmxjzoysl001ptx6w7qn2jkwt", "email": "cristine.garcia@chemhub-tech.com", "phone": "+63 (02) 8352-7912", "title": "Order Management Associate", "mobile": null, "ownerId": "cmxa7fxzl0011psf6l7xnhqp2", "lastName": "M. GARCIA", "companyId": "cmxjzifcb001btx6wpp6fmd9i", "createdAt": "2026-12-12T05:43:55.941Z", "firstName": "CRISTINE FAITH", "reportsTo": null, "updatedAt": "2026-12-12T05:43:55.941Z", "department": "General", "leadStatus": "New", "salutation": "Ms.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Lead", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-12 05:43:54.973	2026-12-12 05:43:56.425
cmxjzr9l0001stx6wgax3yzdj	1797054339422-c4ovwokdpgt	201	{"id": "cmxjzrabr001utx6wlxgza5jx", "city": null, "name": "LABMAN LDA", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "351  916 497 117", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "https://labman.pt/", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-12T05:45:44.199Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-12T05:45:44.199Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "HE IS OUR CUSTOMER HE IS SENDING THE FIRST ORDER AND NOW SOME OF THE ITEMS ARE PENDING LIKE CENTRIFUGE TUBES", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 27, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 05:45:43.236	2026-12-12 05:45:45.832
cmxk0c78l0037tx6w5ri0qk9t	1797055316460-7y1cb4nd9ws	201	{"id": "cmxk0c89d0039tx6wy2i6jo7x", "email": "tuoinguyen@songgiafilter.vn", "phone": "+84 +84-28-54318183", "title": null, "mobile": "+84 +84-28-54318183", "ownerId": "cmxa7fxzl0011psf6l7xnhqp2", "lastName": "Tuoi", "companyId": "cmxk06j3g002vtx6w68a2ol2h", "createdAt": "2026-12-12T06:02:01.297Z", "firstName": "Nguyen Huu", "reportsTo": null, "updatedAt": "2026-12-12T06:02:01.297Z", "department": null, "leadStatus": "New", "salutation": "Mr.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Lead", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-12 06:01:59.974	2026-12-12 06:02:01.969
cmxjzu2f80021tx6wnu6mf14y	1797054470995-hsx5u1uaf1q	201	{"id": "cmxjzu35n0023tx6wb7bvljy0", "city": null, "name": "Perkins Laboratory Stores", "deals": [], "owner": {"id": "cmxa7fxzl0011psf6l7xnhqp2", "name": "DINESH KAPIL"}, "phone": "+256 773 083862", "state": null, "country": "India", "ownerId": "cmxa7fxzl0011psf6l7xnhqp2", "regions": [], "website": null, "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-12T05:47:54.875Z", "createdBy": {"id": "cmxa7fxzl0011psf6l7xnhqp2", "name": "DINESH KAPIL"}, "gstNumber": null, "ownerName": "DINESH KAPIL", "updatedAt": "2026-12-12T05:47:54.875Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7fxzl0011psf6l7xnhqp2", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 28, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Subscriber", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 05:47:53.925	2026-12-12 05:47:56.484
cmxjzvgfx0026tx6w4ln0u6ol	1797054534814-wlwta4c9pcc	201	{"id": "cmxjzvh6c0028tx6w3i4mbhm3", "email": "geral@labman.pt", "phone": "351 916 497 117", "title": "PURCHASE", "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "RODRIGUES", "companyId": "cmxjzrabr001utx6wlxgza5jx", "createdAt": "2026-12-12T05:48:59.700Z", "firstName": "DAVID", "reportsTo": null, "updatedAt": "2026-12-12T05:48:59.700Z", "department": "ADMIN", "leadStatus": "Won", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": "YES", "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-12 05:48:58.749	2026-12-12 05:49:00.181
cmxjzypae002ftx6wadtr8dm9	1797054686580-vupdp5w243	201	{"id": "cmxjzyqeh002htx6wq75kbhqc", "email": "perkstores2@gmail.com", "phone": null, "title": null, "mobile": "+256 776072245", "ownerId": "cmxa7fxzl0011psf6l7xnhqp2", "lastName": "Lutaaya", "companyId": "cmxjzu35n0023tx6wb7bvljy0", "createdAt": "2026-12-12T05:51:31.625Z", "firstName": "Leonard", "reportsTo": null, "updatedAt": "2026-12-12T05:51:31.625Z", "department": null, "leadStatus": "New", "salutation": "Mr.", "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Lead", "mailingCountry": "India", "nextFollowUpAt": null, "roleInPurchase": null, "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": true}	2026-12-12 05:51:30.183	2026-12-12 05:51:32.35
cmxk03u7u002ktx6whhr9yalh	1797054925244-y4zb0c4c8gh	201	{"id": "cmxk03vck002mtx6wp99khz5c", "city": null, "name": "BeyanLab Laboratory", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "+90 553 184 15 96", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "https://www.beyanlab.com/tr", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-12T05:55:31.316Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-12T05:55:31.316Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "he is meet us in Arab lab and they are send the order to us for hydrometer in OEM order", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 29, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 05:55:29.85	2026-12-12 05:55:33.804
cmxk06hyv002ttx6w3756die4	1797055050275-wcz0yznj5p	201	{"id": "cmxk06j3g002vtx6w68a2ol2h", "city": null, "name": "SONG GIA EQUIPMENT TECHNIQUE CO., LTD", "deals": [], "owner": {"id": "cmxa7fxzl0011psf6l7xnhqp2", "name": "DINESH KAPIL"}, "phone": "+84 28-54318183", "state": null, "country": "India", "ownerId": "cmxa7fxzl0011psf6l7xnhqp2", "regions": [], "website": "www.https://songgiafilter.vn/", "contacts": [], "industry": "Others", "timeZone": null, "createdAt": "2026-12-12T05:57:35.404Z", "createdBy": {"id": "cmxa7fxzl0011psf6l7xnhqp2", "name": "DINESH KAPIL"}, "gstNumber": null, "ownerName": "DINESH KAPIL", "updatedAt": "2026-12-12T05:57:35.404Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7fxzl0011psf6l7xnhqp2", "description": null, "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 30, "accountSource": "Other", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Subscriber", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 05:57:33.797	2026-12-12 05:57:37.885
cmxk0bi1n0032tx6wyl1taen6	1797055282811-hryh998omd9	201	{"id": "cmxk0bj2c0034tx6w2bd9fije", "email": "info@beyanlab.com", "phone": "90 553 184 15 96", "title": "PURCHASE", "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "KAYA", "companyId": "cmxk03vck002mtx6wp99khz5c", "createdAt": "2026-12-12T06:01:28.645Z", "firstName": "SAMET", "reportsTo": null, "updatedAt": "2026-12-12T06:01:28.645Z", "department": "ADMIN", "leadStatus": "Qualified", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": "YES", "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-12 06:01:27.323	2026-12-12 06:01:29.308
cmxk0rsk4003dtx6wwvd509i1	1797056043319-fotwnuyhqko	201	{"id": "cmxk0rtct003ftx6wlrbs8hn4", "city": null, "name": "CRYSTAL CORE TRADING QATAR", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "974  7771 8797", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "CCTQA.COM", "contacts": [], "industry": "Chemical", "timeZone": null, "createdAt": "2026-12-12T06:14:08.474Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-12T06:14:08.474Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "HE IS OUR EXISTING CUSTOMER SENDING SMALL ORDER WITH US, WAITING FOR THE PACKING LIST FROM THE PRODUCTION THEN I CAN DISPATCH THE GOODS ACCORDINGLY", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 31, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 06:14:07.444	2026-12-12 06:14:10.415
cmxk1j1sb003rtx6w9yz9hcv0	1797057316387-maw31m42yrg	201	{"id": "cmxk1j2jl003ttx6wu08ckfys", "city": null, "name": "INTERPLANT", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "353  87 948 5642", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "interplant ireland", "contacts": [], "industry": "Dealers", "timeZone": null, "createdAt": "2026-12-12T06:35:20.098Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-12T06:35:20.098Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "he is our existing customer and sending order yearly", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 32, "accountSource": "Event", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 06:35:19.116	2026-12-12 06:35:21.752
cmxk1n8ov0040tx6wk4v6jklg	1797057511379-pug6nivybw	201	{"id": "cmxk1n9tq0042tx6wdef02n0f", "email": "james@interplantireland.com", "phone": "353 87 948 5642", "title": "owner", "mobile": null, "ownerId": "cmxa7g17g0013psf620k532vx", "lastName": "purdy", "companyId": "cmxk1j2jl003ttx6wu08ckfys", "createdAt": "2026-12-12T06:38:36.158Z", "firstName": "james", "reportsTo": null, "updatedAt": "2026-12-12T06:38:36.158Z", "department": "HEAD", "leadStatus": "Won", "salutation": null, "description": null, "mailingCity": null, "mailingState": null, "contactSource": null, "mailingStreet": null, "authorityLevel": null, "lifecycleStage": "Customer", "mailingCountry": null, "nextFollowUpAt": null, "roleInPurchase": "YES", "lastContactedAt": null, "mailingAddress2": null, "mailingPostalCode": null, "sameAsCompanyAddress": false}	2026-12-12 06:38:34.687	2026-12-12 06:38:36.894
cmxk1rg230045tx6w9kum59cj	1797057706873-utlqkfxwcam	201	{"id": "cmxk1rh7a0047tx6wggwx20wf", "city": null, "name": "Aarhus University", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": null, "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "Aarhus University", "contacts": [], "industry": "Testing Lab", "timeZone": null, "createdAt": "2026-12-12T06:41:52.342Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-12T06:41:52.342Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "he is given very small order to us after that not get any response and doing follow up with them but not getting any response from it", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 33, "accountSource": "Website", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 06:41:50.859	2026-12-12 06:41:54.842
cmxk2e3yo004etx6wqdull3ha	1797058764877-u5kqmcc9n5	201	{"id": "cmxk2e53o004gtx6wbtv18dln", "city": null, "name": "ACCULAB FRANCE", "deals": [], "owner": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "phone": "+91 230 5793 5620", "state": null, "country": "India", "ownerId": "cmxa7g17g0013psf620k532vx", "regions": [], "website": "www.acculabltd.com", "contacts": [], "industry": "Chemical", "timeZone": null, "createdAt": "2026-12-12T06:59:29.748Z", "createdBy": {"id": "cmxa7g17g0013psf620k532vx", "name": "KOMAL THAKUR"}, "gstNumber": null, "ownerName": "KOMAL THAKUR", "updatedAt": "2026-12-12T06:59:29.748Z", "domainName": null, "isArchived": false, "marketType": "International", "postalCode": null, "billingCity": null, "companySize": null, "createdById": "cmxa7g17g0013psf620k532vx", "description": "he is our customer he is sending the one order with us, but still not getting any response from them", "billingState": null, "customFields": {}, "customerType": "B2B", "shippingCity": null, "subCompanies": [], "accountNumber": 34, "accountSource": "Website", "annualRevenue": null, "billingStreet": null, "customerSince": null, "parentCompany": null, "shippingState": null, "targetAccount": false, "billingCountry": "India", "lifecycleStage": "Customer", "shippingStreet": null, "parentCompanyId": null, "shippingCountry": "India", "numberOfBlockers": 0, "billingPostalCode": null, "numberOfEmployees": null, "shippingPostalCode": null, "linkedinCompanyPage": null, "shippingSameAsBilling": false, "numberOfDecisionMakers": 0, "idealCustomerProfileTier": null, "numberOfBuyingRoleContacts": 0}	2026-12-12 06:59:28.272	2026-12-12 06:59:32.259
\.


--
-- Data for Name: Integration; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Integration" (id, provider, status, config, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Lead; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Lead" (id, title, status, priority, value, source, "expectedCloseAt", "ownerId", "companyId", "contactId", "dealerId", "stageId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Meeting; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Meeting" (id, name, "activityAt", "ownerId", type, outcome, location, "contactId", "dealId", "companyId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: MeetingReminder; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."MeetingReminder" (id, "meetingId", "remindAt", "offsetMin", dismissed, delivered, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Note; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Note" (id, body, "leadId", "contactId", "authorId", "createdAt", "updatedAt", title, "companyId") FROM stdin;
\.


--
-- Data for Name: NoteActivity; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."NoteActivity" (id, "noteId", "activityId", kind, "createdAt") FROM stdin;
\.


--
-- Data for Name: Permission; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Permission" (id, action, subject, description, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Pipeline; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Pipeline" (id, name, "createdAt", "updatedAt") FROM stdin;
cmvp4ke570005h7z5lm9dtcw9	Sales Pipeline	2026-10-26 10:39:46.843	2026-10-26 10:39:46.843
\.


--
-- Data for Name: PipelineStage; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."PipelineStage" (id, name, "order", color, "createdAt", "updatedAt", "pipelineId", description, probability) FROM stdin;
cmvp4ke570006h7z5eeuy9u93	New	0	bg-[#0b6fd3] text-white	2026-10-26 10:39:46.843	2026-11-17 11:20:29.261	cmvp4ke570005h7z5lm9dtcw9	\N	20
cmvp4ke570007h7z5ew47m2hq	Presentation	1	bg-[#d00082] text-white	2026-10-26 10:39:46.843	2026-11-17 11:20:29.715	cmvp4ke570005h7z5lm9dtcw9	\N	40
cmvp4ke570008h7z5j4dxeduq	Negotiation	2	bg-[#7b4de3] text-white	2026-10-26 10:39:46.843	2026-11-17 11:20:30.155	cmvp4ke570005h7z5lm9dtcw9	\N	60
cmvp4ke570009h7z5bn1t4gx8	Quotation Sent	3	bg-[#f5b82e] text-[#171717]	2026-10-26 10:39:46.843	2026-11-17 11:20:30.581	cmvp4ke570005h7z5lm9dtcw9	\N	80
cmvp4ke57000ah7z51lbx5uy5	Qualified	4	bg-[#00843d] text-white	2026-10-26 10:39:46.843	2026-11-17 11:20:31.031	cmvp4ke570005h7z5lm9dtcw9	\N	90
cmvp4ke57000bh7z540ggaqpl	Unqualified	5	bg-[#b4002b] text-white	2026-10-26 10:39:46.843	2026-11-17 11:20:31.504	cmvp4ke570005h7z5lm9dtcw9	\N	0
\.


--
-- Data for Name: Product; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Product" (id, sku, slug, name, category, categories, page, features, "descriptionHtml", images, "isArchived", "createdAt", "updatedAt") FROM stdin;
OM260	OM260	nylon-syringe-filters-sterile-om260	Nylon Syringe Filters, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	29	["Individually packed.", "Used for HPLC Solvents sample filtration, Mobile Phase separation, aqueous as well as organic solvent filtration."]	<strong>OM260 - Nylon Syringe Filters, Sterile</strong><ul><li>Individually packed.</li><li>Used for HPLC Solvents sample filtration, Mobile Phase separation, aqueous as well as organic solvent filtration.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:16.1	2026-10-26 05:16:16.1
OM264	OM264	nylon-syringe-filters-non-sterile-om264	Nylon Syringe Filters, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	29	["Packed in LDPE Zip Lock Bag.", "Used for HPLC Solvents sample filtration, Mobile Phase separation, aqueous as well as organic solvent filtration."]	<strong>OM264 - Nylon Syringe Filters, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li><li>Used for HPLC Solvents sample filtration, Mobile Phase separation, aqueous as well as organic solvent filtration.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:16:17.151	2026-10-26 05:16:17.151
OM268	OM268	high-flow-syringe-filters-om268	High Flow Syringe Filters	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	30	["Supply with LDPE Zip Lock Bag.", "Hydrophilic Nylon.", "Suitable for faster filtration especially for mobile Phase."]	<strong>OM268 - High Flow Syringe Filters</strong><ul><li>Supply with LDPE Zip Lock Bag.</li><li>Hydrophilic Nylon.</li><li>Suitable for faster filtration especially for mobile Phase.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:16:17.836	2026-10-26 05:16:17.836
OM270	OM270	ca-syringe-filters-sterile-om270	CA Syringe Filters, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	31	["Individually packed.", "Used for filtration of Protein solutions, and aqueous as well as organic solvent filtration."]	<strong>OM270 - CA Syringe Filters, Sterile</strong><ul><li>Individually packed.</li><li>Used for filtration of Protein solutions, and aqueous as well as organic solvent filtration.</li></ul>	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:18.527	2026-10-26 05:16:18.527
OM274	OM274	ca-syringe-filters-non-sterile-om274	CA Syringe Filters, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	31	["Packed in LDPE Zip Lock Bag.", "Used for Media filtration and Mobile Phase filtration."]	<strong>OM274 - CA Syringe Filters, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li><li>Used for Media filtration and Mobile Phase filtration.</li></ul>	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:19.239	2026-10-26 05:16:19.239
OM277	OM277	pvdf-syringe-filters-sterile-om277	PVDF Syringe Filters, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	32	["Individually packed.", "Used for Analytical and Research applications, aqueous as well as organic solvent filtration, and filtration of difficult filter solutions."]	<strong>OM277 - PVDF Syringe Filters, Sterile</strong><ul><li>Individually packed.</li><li>Used for Analytical and Research applications, aqueous as well as organic solvent filtration, and filtration of difficult filter solutions.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:19.992	2026-10-26 05:16:19.992
OM281	OM281	pvdf-syringe-filters-non-sterile-om281	PVDF Syringe Filters, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	32	["Packed in LDPE Zip Lock Bag.", "Used for Mobile Phase, Media and difficult to filter solutions without sterility."]	<strong>OM281 - PVDF Syringe Filters, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li><li>Used for Mobile Phase, Media and difficult to filter solutions without sterility.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:20.706	2026-10-26 05:16:20.706
OM285	OM285	pes-syringe-filters-sterile-om285	PES Syringe Filters, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	33	["Individually packed.", "Low protein binding to minimize sample loss, Wide chemical compatibility, and Low sample absorption.", "Used for Analytical and Research applications, aqueous as well as organic solvent filtration, and filtration of difficult filter solutions."]	<strong>OM285 - PES Syringe Filters, Sterile</strong><ul><li>Individually packed.</li><li>Low protein binding to minimize sample loss, Wide chemical compatibility, and Low sample absorption.</li><li>Used for Analytical and Research applications, aqueous as well as organic solvent filtration, and filtration of difficult filter solutions.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:16:21.474	2026-10-26 05:16:21.474
OM289	OM289	pes-syringe-filters-non-sterile-om289	PES Syringe Filters, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	33	["Packed in LDPE Zip Lock Bag.", "Used for Mobile Phase, Media and difficult to filter solutions without sterility."]	<strong>OM289 - PES Syringe Filters, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li><li>Used for Mobile Phase, Media and difficult to filter solutions without sterility.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:22.157	2026-10-26 05:16:22.157
OM293	OM293	ptfe-syringe-filters-hydrophobic-sterile-om293	PTFE Syringe Filters, Hydrophobic, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	34	["Individually packed.", "Used for Analytical and Research applications for Air sampling, non-aqueous base organic solvent filtration and highly aggressive colloidal solutions."]	<strong>OM293 - PTFE Syringe Filters, Hydrophobic, Sterile</strong><ul><li>Individually packed.</li><li>Used for Analytical and Research applications for Air sampling, non-aqueous base organic solvent filtration and highly aggressive colloidal solutions.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	f	2026-10-26 05:16:22.892	2026-10-26 05:16:22.892
OM297	OM297	ptfe-syringe-filters-hydrophobic-non-sterile-om297	PTFE Syringe Filters, Hydrophobic, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	34	["Packed in LDPE Zip Lock Bag.", "Used for Mobile Phase, Media and difficult to filter solutions without sterility."]	<strong>OM297 - PTFE Syringe Filters, Hydrophobic, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li><li>Used for Mobile Phase, Media and difficult to filter solutions without sterility.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	f	2026-10-26 05:16:23.612	2026-10-26 05:16:23.612
OM301	OM301	ptfe-syringe-filters-hydrophilic-sterile-om301	PTFE Syringe Filters, Hydrophilic, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	35	["Individually packed.", "Media - Polytetrafluoroethylene (Hydrophilic), wide chemical compatible.", "Filter Media: Borosilicate Glass Fiber.", "Made from special hydrophilic PTFE membrane as the west extractable, excellent solvent and pH resistance and optically clear when wet with water.", "Used for aqueous and aggressive organic solvent based solutions.", "Absolute Microbial Retention.", "Accurate analysis HPLC certified for low levels of UV-absorbing extractable.", "High flow rates with minimal aqueous extractable.", "Low surface friction coefficient: 0.1.", "Low protein binding fine particles removal from aqueous and organic solution."]	<strong>OM301 - PTFE Syringe Filters, Hydrophilic, Sterile</strong><ul><li>Individually packed.</li><li>Media - Polytetrafluoroethylene (Hydrophilic), wide chemical compatible.</li><li>Filter Media: Borosilicate Glass Fiber.</li><li>Made from special hydrophilic PTFE membrane as the west extractable, excellent solvent and pH resistance and optically clear when wet with water.</li><li>Used for aqueous and aggressive organic solvent based solutions.</li><li>Absolute Microbial Retention.</li><li>Accurate analysis HPLC certified for low levels of UV-absorbing extractable.</li><li>High flow rates with minimal aqueous extractable.</li><li>Low surface friction coefficient: 0.1.</li><li>Low protein binding fine particles removal from aqueous and organic solution.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	f	2026-10-26 05:16:24.333	2026-10-26 05:16:24.333
OM304	OM304	ptfe-syringe-filters-hydrophilic-non-sterile-om304	PTFE Syringe Filters, Hydrophilic, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	35	["Packed in LDPE Zip Lock Bag.", "Media - Polytetrafluoroethylene (Hydrophilic), wide chemical compatible.", "Filter Media: Borosilicate Glass Fiber.", "Used for filtration of HPLC, UPLC Ion-Chromatography and conc. aqueous samples.", "Used for Analytical and Aerosol sampling.", "Lowest extractable and excellent solvent resistance."]	<strong>OM304 - PTFE Syringe Filters, Hydrophilic, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li><li>Media - Polytetrafluoroethylene (Hydrophilic), wide chemical compatible.</li><li>Filter Media: Borosilicate Glass Fiber.</li><li>Used for filtration of HPLC, UPLC Ion-Chromatography and conc. aqueous samples.</li><li>Used for Analytical and Aerosol sampling.</li><li>Lowest extractable and excellent solvent resistance.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:25.074	2026-10-26 05:16:25.074
OM307	OM307	glass-fiber-syringe-filters-om307	Glass Fiber Syringe Filters	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	36	["Media - Borosilicate Glass Fiber.", "Housing - Polypropylene.", "Packed in LDPE Zip Lock Bag.", "High retention efficiency of 99% for 1.6µm/1.0µm spherical particles.", "Very useful when relatively dirty solutions are to be clarified, or for pre-filtration.", "For High throughput, Sample cleaning and Particle removal.", "Removes particulate that interferes with UV/VIS spectrophotometric analysis.", "Can be used alone or in series with another OMSONS Syringe Filter."]	<strong>OM307 - Glass Fiber Syringe Filters</strong><ul><li>Media - Borosilicate Glass Fiber.</li><li>Housing - Polypropylene.</li><li>Packed in LDPE Zip Lock Bag.</li><li>High retention efficiency of 99% for 1.6µm/1.0µm spherical particles.</li><li>Very useful when relatively dirty solutions are to be clarified, or for pre-filtration.</li><li>For High throughput, Sample cleaning and Particle removal.</li><li>Removes particulate that interferes with UV/VIS spectrophotometric analysis.</li><li>Can be used alone or in series with another OMSONS Syringe Filter.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:16:25.766	2026-10-26 05:16:25.766
OM310	OM310	mce-syringe-filters-sterile-om310	MCE Syringe Filters, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	37	["Individually packed.", "Excellent Microbial retention and high flow rate.", "Used for Microbiological analysis, General lab filtration, Particle analysis and for aqueous as well as organic solvent filtration."]	<strong>OM310 - MCE Syringe Filters, Sterile</strong><ul><li>Individually packed.</li><li>Excellent Microbial retention and high flow rate.</li><li>Used for Microbiological analysis, General lab filtration, Particle analysis and for aqueous as well as organic solvent filtration.</li></ul>	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	f	2026-10-26 05:16:26.473	2026-10-26 05:16:26.473
OM314	OM314	mce-syringe-filters-non-sterile-om314	MCE Syringe Filters, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	37	["Packed in LDPE Zip Lock Bag.", "Used for general lab filtration, and aqueous as well as organic solvent filtration."]	<strong>OM314 - MCE Syringe Filters, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li><li>Used for general lab filtration, and aqueous as well as organic solvent filtration.</li></ul>	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	f	2026-10-26 05:16:27.195	2026-10-26 05:16:27.195
OM351	OM351	nylon-syringe-filters-sterile-om351	Nylon Syringe Filters, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	38	["Individually packed."]	<strong>OM351 - Nylon Syringe Filters, Sterile</strong><ul><li>Individually packed.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:27.911	2026-10-26 05:16:27.911
OM354	OM354	nylon-syringe-filters-non-sterile-om354	Nylon Syringe Filters, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	38	["Packed in LDPE Zip Lock Bag."]	<strong>OM354 - Nylon Syringe Filters, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:16:28.615	2026-10-26 05:16:28.615
OM357	OM357	ca-syringe-filters-sterile-om357	CA Syringe Filters, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	38	["Individually packed."]	<strong>OM357 - CA Syringe Filters, Sterile</strong><ul><li>Individually packed.</li></ul>	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:29.371	2026-10-26 05:16:29.371
OM360	OM360	ca-syringe-filters-non-sterile-om360	CA Syringe Filters, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	38	["Packed in LDPE Zip Lock Bag."]	<strong>OM360 - CA Syringe Filters, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li></ul>	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:30.064	2026-10-26 05:16:30.064
OM363	OM363	pvdf-syringe-filters-sterile-om363	PVDF Syringe Filters, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	39	["Individually packed."]	<strong>OM363 - PVDF Syringe Filters, Sterile</strong><ul><li>Individually packed.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:30.769	2026-10-26 05:16:30.769
OM366	OM366	pvdf-syringe-filters-non-sterile-om366	PVDF Syringe Filters, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	39	["Packed in LDPE Zip Lock Bag."]	<strong>OM366 - PVDF Syringe Filters, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:31.695	2026-10-26 05:16:31.695
OM369	OM369	pes-syringe-filters-sterile-om369	PES Syringe Filters, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	39	["Individually packed."]	<strong>OM369 - PES Syringe Filters, Sterile</strong><ul><li>Individually packed.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:32.481	2026-10-26 05:16:32.481
OM372	OM372	pes-syringe-filters-non-sterile-om372	PES Syringe Filters, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	39	["Packed in LDPE Zip Lock Bag."]	<strong>OM372 - PES Syringe Filters, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:33.166	2026-10-26 05:16:33.166
OM375	OM375	ptfe-syringe-filters-hydrophobic-sterile-om375	PTFE Syringe Filters, Hydrophobic, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	40	["Individually packed."]	<strong>OM375 - PTFE Syringe Filters, Hydrophobic, Sterile</strong><ul><li>Individually packed.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	f	2026-10-26 05:16:33.866	2026-10-26 05:16:33.866
OM378	OM378	ptfe-syringe-filters-hydrophobic-non-sterile-om378	PTFE Syringe Filters, Hydrophobic, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	40	["Packed in LDPE Zip Lock Bag."]	<strong>OM378 - PTFE Syringe Filters, Hydrophobic, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	f	2026-10-26 05:16:34.558	2026-10-26 05:16:34.558
OM381	OM381	ptfe-syringe-filters-hydrophilic-sterile-om381	PTFE Syringe Filters, Hydrophilic, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	40	["Individually packed."]	<strong>OM381 - PTFE Syringe Filters, Hydrophilic, Sterile</strong><ul><li>Individually packed.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	f	2026-10-26 05:16:35.268	2026-10-26 05:16:35.268
OM384	OM384	ptfe-syringe-filters-hydrophilic-non-sterile-om384	PTFE Syringe Filters, Hydrophilic, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	40	["Packed in LDPE Zip Lock Bag."]	<strong>OM384 - PTFE Syringe Filters, Hydrophilic, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	f	2026-10-26 05:16:35.936	2026-10-26 05:16:35.936
OM387	OM387	mce-syringe-filters-sterile-om387	MCE Syringe Filters, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	41	["Individually packed."]	<strong>OM387 - MCE Syringe Filters, Sterile</strong><ul><li>Individually packed.</li></ul>	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	f	2026-10-26 05:16:36.639	2026-10-26 05:16:36.639
OM391	OM391	mce-syringe-filters-non-sterile-om391	MCE Syringe Filters, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	41	["Packed in LDPE Zip Lock Bag."]	<strong>OM391 - MCE Syringe Filters, Non-Sterile</strong><ul><li>Packed in LDPE Zip Lock Bag.</li></ul>	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	f	2026-10-26 05:16:37.333	2026-10-26 05:16:37.333
OM318	OM318	double-layered-syringe-filters-nylon-sterile-om318	Double Layered Syringe Filters, Nylon, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	42	[]	<strong>OM318 - Double Layered Syringe Filters, Nylon, Sterile</strong>	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Nylon-Sterile.webp"]	f	2026-10-26 05:16:38.034	2026-10-26 05:16:38.034
OM320	OM320	double-layered-syringe-filters-nylon-non-sterile-om320	Double Layered Syringe Filters, Nylon, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	42	[]	<strong>OM320 - Double Layered Syringe Filters, Nylon, Non-Sterile</strong>	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Nylon-Non-Sterile.webp"]	f	2026-10-26 05:16:38.748	2026-10-26 05:16:38.748
OM322	OM322	double-layered-syringe-filters-pes-sterile-om322	Double Layered Syringe Filters, PES, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	42	[]	<strong>OM322 - Double Layered Syringe Filters, PES, Sterile</strong>	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PES-Sterile.webp"]	f	2026-10-26 05:16:39.456	2026-10-26 05:16:39.456
OM324	OM324	double-layered-syringe-filters-pes-non-sterile-om324	Double Layered Syringe Filters, PES, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	42	[]	<strong>OM324 - Double Layered Syringe Filters, PES, Non-Sterile</strong>	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PES-Non-Sterile.webp"]	f	2026-10-26 05:16:40.157	2026-10-26 05:16:40.157
OM326	OM326	double-layered-syringe-filters-pvdf-sterile-om326	Double Layered Syringe Filters, PVDF, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	43	[]	<strong>OM326 - Double Layered Syringe Filters, PVDF, Sterile</strong>	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PVDF-Sterile.webp"]	f	2026-10-26 05:16:40.853	2026-10-26 05:16:40.853
OM328	OM328	double-layered-syringe-filters-pvdf-non-sterile-om328	Double Layered Syringe Filters, PVDF, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	43	[]	<strong>OM328 - Double Layered Syringe Filters, PVDF, Non-Sterile</strong>	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PVDF-Non-Sterile.webp"]	f	2026-10-26 05:16:41.576	2026-10-26 05:16:41.576
OM330	OM330	double-layered-syringe-filters-hydrophobic-ptfe-sterile-om330	Double Layered Syringe Filters, Hydrophobic PTFE, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	43	[]	<strong>OM330 - Double Layered Syringe Filters, Hydrophobic PTFE, Sterile</strong>	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophobic-PTFE-Sterile.webp"]	f	2026-10-26 05:16:42.292	2026-10-26 05:16:42.292
OM332	OM332	double-layered-syringe-filters-hydrophobic-ptfe-non-sterile-om332	Double Layered Syringe Filters, Hydrophobic PTFE, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	43	[]	<strong>OM332 - Double Layered Syringe Filters, Hydrophobic PTFE, Non-Sterile</strong>	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophobic-PTFE-Non-Sterile.webp"]	f	2026-10-26 05:16:42.998	2026-10-26 05:16:42.998
OM334	OM334	double-layered-syringe-filters-hydrophilic-ptfe-sterile-om334	Double Layered Syringe Filters, Hydrophilic PTFE, Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	44	[]	<strong>OM334 - Double Layered Syringe Filters, Hydrophilic PTFE, Sterile</strong>	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophilic-PTFE-Sterile.webp"]	f	2026-10-26 05:16:43.753	2026-10-26 05:16:43.753
OM336	OM336	double-layered-syringe-filters-hydrophilic-ptfe-non-sterile-om336	Double Layered Syringe Filters, Hydrophilic PTFE, Non-Sterile	Filters & Membrane	["Filters & Membrane > Syringe Filters", "Filters & Membrane"]	44	[]	<strong>OM336 - Double Layered Syringe Filters, Hydrophilic PTFE, Non-Sterile</strong>	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophilic-PTFE-Non-Sterile.webp"]	f	2026-10-26 05:16:44.494	2026-10-26 05:16:44.494
OM521	OM521	puricap-pes-pp-filter-om521	PuriCap™ PES-PP Filter	Filters & Membrane	["Filters & Membrane > Filters", "Filters & Membrane"]	45	["Polyethersulfone Membrane Hydrophilic.", "Support Layer Polypropylene.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM521 - PuriCap™ PES-PP Filter</strong><ul><li>Polyethersulfone Membrane Hydrophilic.</li><li>Support Layer Polypropylene.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM522	OM522	puricap-pvdf-pp-filter-om522	PuriCap™ PVDF-PP Filter	Filters & Membrane	["Filters & Membrane > Filters", "Filters & Membrane"]	46	["PVDF Membrane Hydrophilic.", "Support Layer Polypropylene.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM522 - PuriCap™ PVDF-PP Filter</strong><ul><li>PVDF Membrane Hydrophilic.</li><li>Support Layer Polypropylene.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:16:45.893	2026-10-26 05:16:45.893
OM523	OM523	puricap-pvdf-pp-filter-om523	PuriCap™ PVDF-PP Filter	Filters & Membrane	["Filters & Membrane > Filters", "Filters & Membrane"]	47	["PVDF Membrane Hydrophobic.", "Support Layer Polypropylene.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM523 - PuriCap™ PVDF-PP Filter</strong><ul><li>PVDF Membrane Hydrophobic.</li><li>Support Layer Polypropylene.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:16:46.591	2026-10-26 05:16:46.591
OM524	OM524	puricap-ptfe-pp-filter-om524	PuriCap™ PTFE-PP Filter	Filters & Membrane	["Filters & Membrane > Filters", "Filters & Membrane"]	48	["PTFE Membrane Hydrophobic.", "Support Layer Polypropylene.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM524 - PuriCap™ PTFE-PP Filter</strong><ul><li>PTFE Membrane Hydrophobic.</li><li>Support Layer Polypropylene.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:16:47.351	2026-10-26 05:16:47.351
OM401	OM401	nylon-membrane-disc-filter-om401	Nylon Membrane Disc Filter	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	49	["Wide chemical compatibility.", "Absolute reliability & retention.", "Biologically inert.", "Minimal Extractable, High heat resistance, High Flow Rates."]	<strong>OM401 - Nylon Membrane Disc Filter</strong><ul><li>Wide chemical compatibility.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li><li>Minimal Extractable, High heat resistance, High Flow Rates.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	f	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM407	OM407	pvdf-membrane-disc-filter-om407	PVDF Membrane Disc Filter	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	49	["Wide chemical compatibility.", "Absolute reliability & retention.", "Biologically inert.", "Minimal Extractable, High heat resistance, High Flow Rates."]	<strong>OM407 - PVDF Membrane Disc Filter</strong><ul><li>Wide chemical compatibility.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li><li>Minimal Extractable, High heat resistance, High Flow Rates.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PVDF-Membrane-Disc-Filter.webp"]	f	2026-10-26 05:16:48.89	2026-10-26 05:16:48.89
OM410	OM410	ptfe-membrane-disc-filter-hydrophilic-om410	PTFE Membrane Disc Filter, Hydrophilic	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	49	["Wide chemical compatibility.", "Absolute reliability & retention.", "Biologically inert.", "Minimal Extractable, High heat resistance, High Flow Rates."]	<strong>OM410 - PTFE Membrane Disc Filter, Hydrophilic</strong><ul><li>Wide chemical compatibility.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li><li>Minimal Extractable, High heat resistance, High Flow Rates.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophilic.webp"]	f	2026-10-26 05:16:49.618	2026-10-26 05:16:49.618
OM413	OM413	ptfe-membrane-disc-filter-hydrophobic-om413	PTFE Membrane Disc Filter, Hydrophobic	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	50	["Wide chemical compatibility.", "Absolute reliability & retention.", "Biologically inert.", "Minimal Extractable, High heat resistance, High Flow Rates."]	<strong>OM413 - PTFE Membrane Disc Filter, Hydrophobic</strong><ul><li>Wide chemical compatibility.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li><li>Minimal Extractable, High heat resistance, High Flow Rates.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophobic.webp"]	f	2026-10-26 05:16:50.336	2026-10-26 05:16:50.336
OM416	OM416	pes-membrane-disc-filter-om416	PES Membrane Disc Filter	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	50	["Wide chemical compatibility.", "Minimal Extractable.", "High heat resistance.", "Absolute reliability & retention.", "Biologically inert."]	<strong>OM416 - PES Membrane Disc Filter</strong><ul><li>Wide chemical compatibility.</li><li>Minimal Extractable.</li><li>High heat resistance.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	f	2026-10-26 05:16:51.073	2026-10-26 05:16:51.073
189	189	filter-holders-stainless-steel-189	Filter Holders, Stainless Steel	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane", "Metalware"]	54	[]	<strong>189 - Filter Holders, Stainless Steel</strong>	["https://omsonslabs.com/wp-content/uploads/vacuum-filter-holders-47mm-stainless-steel.webp"]	f	2026-10-26 05:16:58.516	2026-10-26 05:16:58.516
OM419	OM419	glass-fiber-membrane-disc-filter-om419	Glass Fiber Membrane Disc Filter	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	50	["Wide chemical compatibility.", "Minimal Extractable.", "High heat resistance.", "Absolute reliability & retention.", "Biologically inert."]	<strong>OM419 - Glass Fiber Membrane Disc Filter</strong><ul><li>Wide chemical compatibility.</li><li>Minimal Extractable.</li><li>High heat resistance.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	f	2026-10-26 05:16:51.772	2026-10-26 05:16:51.772
OM423	OM423	cn-membrane-disc-filter-om423	CN Membrane Disc Filter	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	51	["Wide chemical compatibility.", "Minimal Extractable.", "High heat resistance.", "Absolute reliability & retention.", "Biologically inert."]	<strong>OM423 - CN Membrane Disc Filter</strong><ul><li>Wide chemical compatibility.</li><li>Minimal Extractable.</li><li>High heat resistance.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li></ul>	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	f	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM427	OM427	cn-membrane-disc-filter-sterile-om427	CN Membrane Disc Filter, Sterile	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	51	["Wide chemical compatibility.", "Minimal Extractable.", "High heat resistance.", "Absolute reliability & retention.", "Biologically inert."]	<strong>OM427 - CN Membrane Disc Filter, Sterile</strong><ul><li>Wide chemical compatibility.</li><li>Minimal Extractable.</li><li>High heat resistance.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li></ul>	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Sterile.webp"]	f	2026-10-26 05:16:53.216	2026-10-26 05:16:53.216
OM428	OM428	cn-membrane-disc-filter-gridded-om428	CN Membrane Disc Filter Gridded	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	52	["Membrane with black grid.", "Wide chemical compatibility.", "Minimal Extractable.", "High heat resistance.", "Absolute reliability & retention.", "Biologically inert.", "Individual wrapped sterile packing."]	<strong>OM428 - CN Membrane Disc Filter Gridded</strong><ul><li>Membrane with black grid.</li><li>Wide chemical compatibility.</li><li>Minimal Extractable.</li><li>High heat resistance.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li><li>Individual wrapped sterile packing.</li></ul>	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Gridded.webp"]	f	2026-10-26 05:16:53.938	2026-10-26 05:16:53.938
OM429	OM429	cn-membrane-disc-filter-plain-hydrophobic-edge-sterile-om429	CN Membrane Disc Filter, Plain, Hydrophobic Edge, Sterile	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	52	["Wide chemical compatibility.", "Minimal Extractable.", "High heat resistance.", "Absolute reliability & retention.", "Biologically inert.", "Individual wrapped sterile packing."]	<strong>OM429 - CN Membrane Disc Filter, Plain, Hydrophobic Edge, Sterile</strong><ul><li>Wide chemical compatibility.</li><li>Minimal Extractable.</li><li>High heat resistance.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li><li>Individual wrapped sterile packing.</li></ul>	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Plain-Hydrophobic-Edge-Sterile.webp"]	f	2026-10-26 05:16:54.636	2026-10-26 05:16:54.636
OM430	OM430	cn-membrane-disc-filter-gridded-hydrophobic-edge-sterile-om430	CN Membrane Disc Filter, Gridded, Hydrophobic Edge, Sterile	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	52	["Membrane with black grid.", "The Edge from all sides specially treated to make the area hydrophobic.", "Wide chemical compatibility.", "Minimal Extractable.", "High heat resistance.", "Absolute reliability & retention.", "Biologically inert.", "Individual wrapped sterile packing."]	<strong>OM430 - CN Membrane Disc Filter, Gridded, Hydrophobic Edge, Sterile</strong><ul><li>Membrane with black grid.</li><li>The Edge from all sides specially treated to make the area hydrophobic.</li><li>Wide chemical compatibility.</li><li>Minimal Extractable.</li><li>High heat resistance.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li><li>Individual wrapped sterile packing.</li></ul>	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Gridded-Hydrophobic-Edge-Sterile.webp"]	f	2026-10-26 05:16:55.274	2026-10-26 05:16:55.274
OM431	OM431	cn-membrane-disc-filter-gridded-hydrophobic-edge-sterile-with-absorbent-pad-om431	CN Membrane Disc Filter, Gridded, Hydrophobic Edge, Sterile with Absorbent Pad	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	53	["Membrane with black grid.", "The Edge from all sides specially treated to make the area hydrophobic.", "Wide chemical compatibility.", "Minimal Extractable.", "High heat resistance.", "Absolute reliability & retention.", "Biologically inert.", "Individual wrapped sterile packing."]	<strong>OM431 - CN Membrane Disc Filter, Gridded, Hydrophobic Edge, Sterile with Absorbent Pad</strong><ul><li>Membrane with black grid.</li><li>The Edge from all sides specially treated to make the area hydrophobic.</li><li>Wide chemical compatibility.</li><li>Minimal Extractable.</li><li>High heat resistance.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li><li>Individual wrapped sterile packing.</li></ul>	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Gridded-Hydrophobic-Edge-Sterile-with-Absorbent-Pad.webp"]	f	2026-10-26 05:16:55.918	2026-10-26 05:16:55.918
OM432	OM432	pvdf-membrane-disc-filter-gridded-sterile-om432	PVDF Membrane Disc Filter Gridded, Sterile	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	53	["Membrane with black grid.", "Wide chemical compatibility.", "Minimal Extractable.", "High heat resistance.", "Absolute reliability & retention.", "Biologically inert.", "Individual wrapped sterile packing."]	<strong>OM432 - PVDF Membrane Disc Filter Gridded, Sterile</strong><ul><li>Membrane with black grid.</li><li>Wide chemical compatibility.</li><li>Minimal Extractable.</li><li>High heat resistance.</li><li>Absolute reliability &amp; retention.</li><li>Biologically inert.</li><li>Individual wrapped sterile packing.</li></ul>	["https://omsonslabs.com/wp-content/uploads/PVDF-Membrane-Disc-Filter-Gridded-Sterile.webp"]	f	2026-10-26 05:16:56.54	2026-10-26 05:16:56.54
OM433	OM433	absorbent-pads-nutrient-pads-om433	Absorbent Pads (Nutrient Pads)	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	53	["Pure white cellulose.", "Used as Filter support"]	<strong>OM433 - Absorbent Pads (Nutrient Pads)</strong><ul><li>Pure white cellulose.</li><li>Used as Filter support</li></ul>	["https://omsonslabs.com/wp-content/uploads/Absorbent-Pads-Nutrient-Pads.webp"]	f	2026-10-26 05:16:57.317	2026-10-26 05:16:57.317
OM434	OM434	absorbent-pads-nutrient-pads-sterile-om434	Absorbent Pads (Nutrient Pads) Sterile	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	54	["Pure white cellulose.", "Used as Filter support"]	<strong>OM434 - Absorbent Pads (Nutrient Pads) Sterile</strong><ul><li>Pure white cellulose.</li><li>Used as Filter support</li></ul>	["https://omsonslabs.com/wp-content/uploads/Absorbent-Pads-Nutrient-Pads-Sterile.webp"]	f	2026-10-26 05:16:57.913	2026-10-26 05:16:57.913
189A	189A	filter-funnel-manifolds-189a	Filter Funnel Manifolds	Filters & Membrane	["Filters & Membrane > Membranes", "Filters & Membrane"]	54	["The stainless steel manifold for three or six filtration units is fitted with stainless steel units.", "The apparatus can be autoclaved and sterilized by dry heat at up to 180°C. Suitable only for vacuum operation. If flushing tubes are used, do not exceed 1.3 bar (300 mbar over-pressure).", "Recommended for microbiology monitors and analytical funnels", "Tubing nozzle 9 mm (inside diameter)", "Filter Size 47/50mm"]	<strong>189A - Filter Funnel Manifolds</strong><ul><li>The stainless steel manifold for three or six filtration units is fitted with stainless steel units.</li><li>The apparatus can be autoclaved and sterilized by dry heat at up to 180°C. Suitable only for vacuum operation. If flushing tubes are used, do not exceed 1.3 bar (300 mbar over-pressure).</li><li>Recommended for microbiology monitors and analytical funnels</li><li>Tubing nozzle 9 mm (inside diameter)</li><li>Filter Size 47/50mm</li></ul>	["https://omsonslabs.com/wp-content/uploads/Filter-Funnel-Manifolds.webp"]	f	2026-10-26 05:16:59.233	2026-10-26 05:16:59.233
OM501	OM501	micro-filter-funnel-om501	Micro Filter Funnel	Filters & Membrane	["Filters & Membrane > Micro Filter Funnels", "Filters & Membrane"]	55	["Microbial Recovery (ISO 7704): Membrane filters for microbiological analysis.", "ASTM 4200-82: Evaluation of ink grid effects on membranes.", "Microbial Retention.", "Sterility.", "Engraved volume markings for accurate sample volume measurement.", "Validated ink grids - no inhibitory effects on microbial recovery or colony count inference.", "Universal compatibility - fits directly on most standard filter manifolds."]	<strong>OM501 - Micro Filter Funnel</strong><ul><li>Microbial Recovery (ISO 7704): Membrane filters for microbiological analysis.</li><li>ASTM 4200-82: Evaluation of ink grid effects on membranes.</li><li>Microbial Retention.</li><li>Sterility.</li><li>Engraved volume markings for accurate sample volume measurement.</li><li>Validated ink grids - no inhibitory effects on microbial recovery or colony count inference.</li><li>Universal compatibility - fits directly on most standard filter manifolds.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM551	OM551	puricap-ny-ps-capsule-filter-om551	PuriCap NY-PS Capsule Filter	Filters & Membrane	["Filters & Membrane > Capsule Filters", "Filters & Membrane"]	56	["Nylon Membrane.", "Support Layer Polyester.", "Wide chemical compatibility.", "Very Low Hold up volumes.", "Absolute reliability & retention."]	<strong>OM551 - PuriCap NY-PS Capsule Filter</strong><ul><li>Nylon Membrane.</li><li>Support Layer Polyester.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li><li>Absolute reliability &amp; retention.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM552	OM552	puricap-pes-pp-capsule-filter-om552	PuriCap™ PES-PP Capsule Filter	Filters & Membrane	["Filters & Membrane > Capsule Filters", "Filters & Membrane"]	57	["Polyethersulfone Membrane Hydrophilic.", "Support Layer Polypropylene.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM552 - PuriCap™ PES-PP Capsule Filter</strong><ul><li>Polyethersulfone Membrane Hydrophilic.</li><li>Support Layer Polypropylene.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM553	OM553	puricap-pes-ps-capsule-filter-om553	PuriCap™ PES-PS Capsule Filter	Filters & Membrane	["Filters & Membrane > Capsule Filters", "Filters & Membrane"]	58	["Polyethersulfone Membrane Hydrophilic.", "Support Layer Polyester.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM553 - PuriCap™ PES-PS Capsule Filter</strong><ul><li>Polyethersulfone Membrane Hydrophilic.</li><li>Support Layer Polyester.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM556	OM556	puricap-pvdf-ps-capsule-filter-hydrophobic-om556	PuriCap™ PVDF-PS Capsule Filter, Hydrophobic	Filters & Membrane	["Filters & Membrane > Capsule Filters", "Filters & Membrane"]	59	["PVDF Membrane Hydrophobic.", "Support Layer Polyester.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM556 - PuriCap™ PVDF-PS Capsule Filter, Hydrophobic</strong><ul><li>PVDF Membrane Hydrophobic.</li><li>Support Layer Polyester.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:02.839	2026-10-26 05:17:02.839
OM557	OM557	puricap-pvdf-ps-capsule-filter-hydrophilic-om557	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic	Filters & Membrane	["Filters & Membrane > Capsule Filters", "Filters & Membrane"]	60	["PVDF Membrane Hydrophilic.", "Support Layer Polyester.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM557 - PuriCap™ PVDF-PS Capsule Filter, Hydrophilic</strong><ul><li>PVDF Membrane Hydrophilic.</li><li>Support Layer Polyester.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM561	OM561	puricap-ptfe-pp-capsule-filter-hydrophobic-om561	PuriCap™ PTFE-PP Capsule Filter, Hydrophobic	Filters & Membrane	["Filters & Membrane > Capsule Filters", "Filters & Membrane"]	61	["PTFE Membrane Hydrophobic.", "Support Layer Polypropylene.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM561 - PuriCap™ PTFE-PP Capsule Filter, Hydrophobic</strong><ul><li>PTFE Membrane Hydrophobic.</li><li>Support Layer Polypropylene.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:04.373	2026-10-26 05:17:04.373
169A	169A	adapters-receiver-delivery-long-stem-169a	Adapters, Receiver, Delivery, Long Stem	Adaptors	["Adaptors"]	74	["With Long stem."]	<strong>169A - Adapters, Receiver, Delivery, Long Stem</strong><ul><li>With Long stem.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-product-details.webp"]	f	2026-10-26 05:17:19.817	2026-10-26 05:17:19.817
OM562	OM562	puricap-pp-capsule-filter-hydrophilic-om562	PuriCap™ PP Capsule Filter, Hydrophilic	Filters & Membrane	["Filters & Membrane > Capsule Filters", "Filters & Membrane"]	62	["PP Membrane Hydrophilic.", "Support Layer Polypropylene.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM562 - PuriCap™ PP Capsule Filter, Hydrophilic</strong><ul><li>PP Membrane Hydrophilic.</li><li>Support Layer Polypropylene.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM571	OM571	purisure-ny-ps-cartridge-filter-om571	PuriSure™ NY-PS Cartridge Filter	Filters & Membrane	["Filters & Membrane > Cartridge Filters", "Filters & Membrane"]	63	["Nylon Membrane.", "Support Layer Polyester.", "Wide chemical compatibility.", "Very Low Hold up volumes.", "Absolute reliability & retention."]	<strong>OM571 - PuriSure™ NY-PS Cartridge Filter</strong><ul><li>Nylon Membrane.</li><li>Support Layer Polyester.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li><li>Absolute reliability &amp; retention.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:05.839	2026-10-26 05:17:05.839
OM572	OM572	purisure-pes-pp-cartridge-filter-om572	PuriSure™ PES-PP Cartridge Filter	Filters & Membrane	["Filters & Membrane > Cartridge Filters", "Filters & Membrane"]	64	["Polyethersulfone Membrane Hydrophilic.", "Support Layer Polypropylene.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM572 - PuriSure™ PES-PP Cartridge Filter</strong><ul><li>Polyethersulfone Membrane Hydrophilic.</li><li>Support Layer Polypropylene.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:06.568	2026-10-26 05:17:06.568
OM573	OM573	purisure-pes-ps-cartridge-filter-om573	PuriSure™ PES-PS Cartridge Filter	Filters & Membrane	["Filters & Membrane > Cartridge Filters", "Filters & Membrane"]	65	["Polyethersulfone Membrane Hydrophilic.", "Support Layer Polyester.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM573 - PuriSure™ PES-PS Cartridge Filter</strong><ul><li>Polyethersulfone Membrane Hydrophilic.</li><li>Support Layer Polyester.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM574	OM574	purisure-pvdf-ps-cartridge-filter-hydrophobic-om574	PuriSure™ PVDF-PS Cartridge Filter, Hydrophobic	Filters & Membrane	["Filters & Membrane > Cartridge Filters", "Filters & Membrane"]	66	["PVDF Membrane Hydrophobic.", "Support Layer Polyester.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM574 - PuriSure™ PVDF-PS Cartridge Filter, Hydrophobic</strong><ul><li>PVDF Membrane Hydrophobic.</li><li>Support Layer Polyester.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:07.995	2026-10-26 05:17:07.995
OM575	OM575	purisure-pvdf-ps-cartridge-filter-hydrophilic-om575	PuriSure™ PVDF-PS Cartridge Filter, Hydrophilic	Filters & Membrane	["Filters & Membrane > Cartridge Filters", "Filters & Membrane"]	66	["PVDF Membrane Hydrophilic.", "Support Layer Polyester."]	<strong>OM575 - PuriSure™ PVDF-PS Cartridge Filter, Hydrophilic</strong><ul><li>PVDF Membrane Hydrophilic.</li><li>Support Layer Polyester.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:08.698	2026-10-26 05:17:08.698
OM576	OM576	purisure-ptfe-pp-cartridge-filter-hydrophobic-om576	PuriSure™ PTFE-PP Cartridge Filter, Hydrophobic	Filters & Membrane	["Filters & Membrane > Cartridge Filters", "Filters & Membrane"]	67	["PTFE Membrane Hydrophobic.", "Support Layer Polypropylene.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM576 - PuriSure™ PTFE-PP Cartridge Filter, Hydrophobic</strong><ul><li>PTFE Membrane Hydrophobic.</li><li>Support Layer Polypropylene.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:09.394	2026-10-26 05:17:09.394
OM577	OM577	purisure-pp-cartridge-filter-om577	PuriSure™ PP Cartridge Filter	Filters & Membrane	["Filters & Membrane > Cartridge Filters", "Filters & Membrane"]	67	["PP Membrane.", "Support Layer Polypropylene.", "Wide chemical compatibility.", "Very Low Hold up volumes."]	<strong>OM577 - PuriSure™ PP Cartridge Filter</strong><ul><li>PP Membrane.</li><li>Support Layer Polypropylene.</li><li>Wide chemical compatibility.</li><li>Very Low Hold up volumes.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:10.086	2026-10-26 05:17:10.086
OM581	OM581	steriguard-canisters-om581	Steriguard Canisters	Filters & Membrane	["Filters & Membrane > Canisters", "Filters & Membrane"]	68	["Canister is available in CN, Nylon, PVDF Membranes.", "The elastic high-elastic pump tube is made of special materials and has long-term durability, wear resistance and pressure resistance to ensure complete detection.", "Transparent blister packs conform to international standards.", "Transparent composite packaging to reduce packaging waste and reflect environmental protection", "Imported medical dialysis packages from the United States can be used to rapidly degrade ethylene oxide and reduce ethylene oxide residues to ensure product sterility.", "Ready to use pre-sterilized sterility testing device which is non-toxic and pyrogen free.", "Used in conjunction with sterility test pumps for testing the sterility of pharmaceutical products.", "Validated for microbial retention, microbial recovery and sterility testing.", "Filter: bubble point method, bacterial retention test.", "Chewing stability test: The culture period is 14 days."]	<strong>OM581 - Steriguard Canisters</strong><ul><li>Canister is available in CN, Nylon, PVDF Membranes.</li><li>The elastic high-elastic pump tube is made of special materials and has long-term durability, wear resistance and pressure resistance to ensure complete detection.</li><li>Transparent blister packs conform to international standards.</li><li>Transparent composite packaging to reduce packaging waste and reflect environmental protection</li><li>Imported medical dialysis packages from the United States can be used to rapidly degrade ethylene oxide and reduce ethylene oxide residues to ensure product sterility.</li><li>Ready to use pre-sterilized sterility testing device which is non-toxic and pyrogen free.</li><li>Used in conjunction with sterility test pumps for testing the sterility of pharmaceutical products.</li><li>Validated for microbial retention, microbial recovery and sterility testing.</li><li>Filter: bubble point method, bacterial retention test.</li><li>Chewing stability test: The culture period is 14 days.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:10.787	2026-10-26 05:17:10.787
159	159	adapters-bushing-with-drip-tip-159	Adapters, Bushing, with Drip-tip	Adaptors	["Adaptors"]	70	["Thick wall and reinforced Rim.", "Outside of the bushing has full length and inside has smaller length.", "For compact assembly of dissimilar Joints."]	<strong>159 - Adapters, Bushing, with Drip-tip</strong><ul><li>Thick wall and reinforced Rim.</li><li>Outside of the bushing has full length and inside has smaller length.</li><li>For compact assembly of dissimilar Joints.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapters-Bushing-with-Drip-tip-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Bushing-with-Drip-tip-product-image-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Bushing-with-Drip-tip-product-image-with-infographics.webp"]	f	2026-10-26 05:17:11.49	2026-10-26 05:17:11.49
170	170	adapters-receiver-170	Adapters, Receiver	Adaptors	["Adaptors"]	74	["Straight Stem."]	<strong>170 - Adapters, Receiver</strong><ul><li>Straight Stem.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem-with-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem-with-details.webp"]	f	2026-10-26 05:17:20.553	2026-10-26 05:17:20.553
159A	159A	adapters-bushing-with-drip-tip-astm-159a	Adapters, Bushing, with Drip-tip, ASTM	Adaptors	["Adaptors"]	70	["These adapters are fabricated with heavy walls for mechanical strength.", "Further strengthened by the heavy, uniform rim at the top which affords a serviceable finger grip.", "These adapters are shorter than the conventional type, thus allowing more compact and convenient assemblies.", "Useful for attaching thermometers."]	<strong>159A - Adapters, Bushing, with Drip-tip, ASTM</strong><ul><li>These adapters are fabricated with heavy walls for mechanical strength.</li><li>Further strengthened by the heavy, uniform rim at the top which affords a serviceable finger grip.</li><li>These adapters are shorter than the conventional type, thus allowing more compact and convenient assemblies.</li><li>Useful for attaching thermometers.</li></ul>	["https://omsonslabs.com/wp-content/uploads/1.webp", "https://omsonslabs.com/wp-content/uploads/2.webp", "https://omsonslabs.com/wp-content/uploads/3.webp"]	f	2026-10-26 05:17:12.107	2026-10-26 05:17:12.107
163	163	adapters-reduction-163	Adapters, Reduction	Adaptors	["Adaptors"]	70	["Complies as per DIN 12257.", "Small size socket at top & big size cone at bottom."]	<strong>163 - Adapters, Reduction</strong><ul><li>Complies as per DIN 12257.</li><li>Small size socket at top &amp; big size cone at bottom.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	f	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163A	163A	adapters-reduction-astm-163a	Adapters, Reduction, ASTM	Adaptors	["Adaptors"]	71	["Complies as per ASTM Standard.", "Small size socket at top & big size cone at bottom."]	<strong>163A - Adapters, Reduction, ASTM</strong><ul><li>Complies as per ASTM Standard.</li><li>Small size socket at top &amp; big size cone at bottom.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-product-image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-infographics.webp"]	f	2026-10-26 05:17:13.427	2026-10-26 05:17:13.427
164	164	adapters-expansion-164	Adapters, Expansion	Adaptors	["Adaptors"]	71	["Complies as per DIN 12257.", "Big size socket at top & small size cone at bottom."]	<strong>164 - Adapters, Expansion</strong><ul><li>Complies as per DIN 12257.</li><li>Big size socket at top &amp; small size cone at bottom.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	f	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164A	164A	adapters-expansion-astm-164a	Adapters, Expansion, ASTM	Adaptors	["Adaptors"]	71	["Complies as per ASTM Standard.", "Big size socket at top & small size cone at bottom."]	<strong>164A - Adapters, Expansion, ASTM</strong><ul><li>Complies as per ASTM Standard.</li><li>Big size socket at top &amp; small size cone at bottom.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-infographics.webp"]	f	2026-10-26 05:17:14.808	2026-10-26 05:17:14.808
165	165	adapters-multiple-with-parallel-necks-165	Adapters, Multiple, with Parallel Necks	Adaptors	["Adaptors"]	72	["Complies as per DIN 12257.", "Comes with two parallel necks with Sockets & one Cone at bottom."]	<strong>165 - Adapters, Multiple, with Parallel Necks</strong><ul><li>Complies as per DIN 12257.</li><li>Comes with two parallel necks with Sockets &amp; one Cone at bottom.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image-with-details.webp"]	f	2026-10-26 05:17:15.507	2026-10-26 05:17:15.507
165A	165A	adapters-multiple-with-parallel-necks-astm-165a	Adapters, Multiple, with Parallel Necks, ASTM	Adaptors	["Adaptors"]	72	["Complies as per DIN 12257.", "Comes with two parallel necks with Sockets & one Cone at bottom."]	<strong>165A - Adapters, Multiple, with Parallel Necks, ASTM</strong><ul><li>Complies as per DIN 12257.</li><li>Comes with two parallel necks with Sockets &amp; one Cone at bottom.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image-with-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image-with-details.webp"]	f	2026-10-26 05:17:16.208	2026-10-26 05:17:16.208
166	166	adapters-multiple-with-side-socket-166	Adapters, Multiple, with Side Socket	Adaptors	["Adaptors"]	72	["Comes with two necks, one vertical, one at 45° & one Cone at bottom."]	<strong>166 - Adapters, Multiple, with Side Socket</strong><ul><li>Comes with two necks, one vertical, one at 45° &amp; one Cone at bottom.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-details.webp"]	f	2026-10-26 05:17:16.897	2026-10-26 05:17:16.897
167	167	adapters-multiple-167	Adapters, Multiple	Adaptors	["Adaptors"]	73	["Comes with three similar necks, two parallel, one at 45°."]	<strong>167 - Adapters, Multiple</strong><ul><li>Comes with three similar necks, two parallel, one at 45°.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-with-infographics.webp"]	f	2026-10-26 05:17:17.615	2026-10-26 05:17:17.615
168	168	adapters-swan-neck-168	Adapters, Swan Neck	Adaptors	["Adaptors"]	73	["Comes with screw thread for a thermometer or to have a rubber hose."]	<strong>168 - Adapters, Swan Neck</strong><ul><li>Comes with screw thread for a thermometer or to have a rubber hose.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-icons.webp"]	f	2026-10-26 05:17:18.308	2026-10-26 05:17:18.308
169	169	adapters-receiver-delivery-short-stem-169	Adapters, Receiver, Delivery, Short Stem	Adaptors	["Adaptors"]	73	["With short stem."]	<strong>169 - Adapters, Receiver, Delivery, Short Stem</strong><ul><li>With short stem.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-with-details.webp"]	f	2026-10-26 05:17:19.126	2026-10-26 05:17:19.126
171	171	adapters-receiver-bend-with-vent-171	Adapters, Receiver, Bend with Vent	Adaptors	["Adaptors"]	74	["With Drip-tip.", "With side arm to provide vent to atmosphere."]	<strong>171 - Adapters, Receiver, Bend with Vent</strong><ul><li>With Drip-tip.</li><li>With side arm to provide vent to atmosphere.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-with-infographics.webp"]	f	2026-10-26 05:17:21.257	2026-10-26 05:17:21.257
171A	171A	adapters-receiver-bend-with-vent-astm-171a	Adapters, Receiver, Bend with Vent, ASTM	Adaptors	["Adaptors"]	75	["With Drip-tip.", "With side arm to provide vent to atmosphere."]	<strong>171A - Adapters, Receiver, Bend with Vent, ASTM</strong><ul><li>With Drip-tip.</li><li>With side arm to provide vent to atmosphere.</li></ul>	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	f	2026-10-26 05:17:21.981	2026-10-26 05:17:21.981
172	172	adapters-receiver-angled-with-vacuum-tubing-172	Adapters, Receiver, Angled, with Vacuum Tubing	Adaptors	["Adaptors"]	75	["Compliance with DIN 12594.", "With Drip-tip & Delivery Stem within Cone.", "Bend with Vacuum Connection & Screw Thread."]	<strong>172 - Adapters, Receiver, Angled, with Vacuum Tubing</strong><ul><li>Compliance with DIN 12594.</li><li>With Drip-tip &amp; Delivery Stem within Cone.</li><li>Bend with Vacuum Connection &amp; Screw Thread.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-with-details.webp"]	f	2026-10-26 05:17:22.577	2026-10-26 05:17:22.577
172A	172A	adapters-receiver-angled-with-vacuum-tubing-astm-172a	Adapters, Receiver, Angled, with Vacuum Tubing, ASTM	Adaptors	["Adaptors"]	75	["Compliance with DIN 12594.", "With Drip-tip & Delivery Stem within Cone.", "Bend with Vacuum Connection & Screw Thread."]	<strong>172A - Adapters, Receiver, Angled, with Vacuum Tubing, ASTM</strong><ul><li>Compliance with DIN 12594.</li><li>With Drip-tip &amp; Delivery Stem within Cone.</li><li>Bend with Vacuum Connection &amp; Screw Thread.</li></ul>	["https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-with-infographics.webp"]	f	2026-10-26 05:17:23.289	2026-10-26 05:17:23.289
\.


--
-- Data for Name: ProductVariant; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ProductVariant" (id, "productId", sku, name, slug, specs, "specsText", pack, price, "priceLabel", "priceBasis", "inStock", images, "createdAt", "updatedAt") FROM stdin;
OM260-020	OM260	OM260-020	Nylon Syringe Filters, Sterile - OM260-020	om260-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	4800.00	4800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:16.1	2026-10-26 05:16:16.1
OM260-045	OM260	OM260-045	Nylon Syringe Filters, Sterile - OM260-045	om260-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	4800.00	4800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:16.1	2026-10-26 05:16:16.1
OM261-020	OM260	OM261-020	Nylon Syringe Filters, Sterile - OM261-020	om261-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	6000.00	6000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:16.1	2026-10-26 05:16:16.1
OM261-045	OM260	OM261-045	Nylon Syringe Filters, Sterile - OM261-045	om261-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	6000.00	6000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:16.1	2026-10-26 05:16:16.1
OM262-020	OM260	OM262-020	Nylon Syringe Filters, Sterile - OM262-020	om262-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	3400.00	3400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:16.1	2026-10-26 05:16:16.1
OM262-045	OM260	OM262-045	Nylon Syringe Filters, Sterile - OM262-045	om262-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	3400.00	3400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:16.1	2026-10-26 05:16:16.1
OM263-020	OM260	OM263-020	Nylon Syringe Filters, Sterile - OM263-020	om263-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	3550.00	3550.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:16.1	2026-10-26 05:16:16.1
OM263-045	OM260	OM263-045	Nylon Syringe Filters, Sterile - OM263-045	om263-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	3500.00	3500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:16.1	2026-10-26 05:16:16.1
OM264-020	OM264	OM264-020	Nylon Syringe Filters, Non-Sterile - OM264-020	om264-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	3200.00	3200.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:17.151	2026-10-26 05:16:17.151
OM264-045	OM264	OM264-045	Nylon Syringe Filters, Non-Sterile - OM264-045	om264-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	3200.00	3200.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:17.151	2026-10-26 05:16:17.151
OM265-020	OM264	OM265-020	Nylon Syringe Filters, Non-Sterile - OM265-020	om265-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	1600.00	1600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:17.151	2026-10-26 05:16:17.151
OM265-045	OM264	OM265-045	Nylon Syringe Filters, Non-Sterile - OM265-045	om265-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	1600.00	1600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:17.151	2026-10-26 05:16:17.151
OM266-020	OM264	OM266-020	Nylon Syringe Filters, Non-Sterile - OM266-020	om266-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	1600.00	1600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:17.151	2026-10-26 05:16:17.151
OM266-045	OM264	OM266-045	Nylon Syringe Filters, Non-Sterile - OM266-045	om266-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	1600.00	1600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:17.151	2026-10-26 05:16:17.151
OM267-020	OM264	OM267-020	Nylon Syringe Filters, Non-Sterile - OM267-020	om267-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	2100.00	2100.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:17.151	2026-10-26 05:16:17.151
OM267-045	OM264	OM267-045	Nylon Syringe Filters, Non-Sterile - OM267-045	om267-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	2100.00	2100.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:17.151	2026-10-26 05:16:17.151
OM268-020	OM268	OM268-020	High Flow Syringe Filters - OM268-020	om268-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	3600.00	3600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:17.836	2026-10-26 05:16:17.836
OM268-045	OM268	OM268-045	High Flow Syringe Filters - OM268-045	om268-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	3600.00	3600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:17.836	2026-10-26 05:16:17.836
OM270-020	OM270	OM270-020	CA Syringe Filters, Sterile - OM270-020	om270-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	6800.00	6800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:18.527	2026-10-26 05:16:18.527
OM270-045	OM270	OM270-045	CA Syringe Filters, Sterile - OM270-045	om270-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	6800.00	6800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:18.527	2026-10-26 05:16:18.527
OM271-020	OM270	OM271-020	CA Syringe Filters, Sterile - OM271-020	om271-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:18.527	2026-10-26 05:16:18.527
OM271-045	OM270	OM271-045	CA Syringe Filters, Sterile - OM271-045	om271-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:18.527	2026-10-26 05:16:18.527
OM272-020	OM270	OM272-020	CA Syringe Filters, Sterile - OM272-020	om272-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	4400.00	4400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:18.527	2026-10-26 05:16:18.527
OM272-045	OM270	OM272-045	CA Syringe Filters, Sterile - OM272-045	om272-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	4400.00	4400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:18.527	2026-10-26 05:16:18.527
OM274-020	OM274	OM274-020	CA Syringe Filters, Non-Sterile - OM274-020	om274-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.239	2026-10-26 05:16:19.239
OM274-045	OM274	OM274-045	CA Syringe Filters, Non-Sterile - OM274-045	om274-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.239	2026-10-26 05:16:19.239
OM275-020	OM274	OM275-020	CA Syringe Filters, Non-Sterile - OM275-020	om275-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	5000.00	5000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.239	2026-10-26 05:16:19.239
OM275-045	OM274	OM275-045	CA Syringe Filters, Non-Sterile - OM275-045	om275-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	5000.00	5000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.239	2026-10-26 05:16:19.239
OM276-020	OM274	OM276-020	CA Syringe Filters, Non-Sterile - OM276-020	om276-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.239	2026-10-26 05:16:19.239
OM276-045	OM274	OM276-045	CA Syringe Filters, Non-Sterile - OM276-045	om276-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.239	2026-10-26 05:16:19.239
OM277-020	OM277	OM277-020	PVDF Syringe Filters, Sterile - OM277-020	om277-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	6600.00	6600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.992	2026-10-26 05:16:19.992
OM277-045	OM277	OM277-045	PVDF Syringe Filters, Sterile - OM277-045	om277-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	6600.00	6600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.992	2026-10-26 05:16:19.992
OM278-020	OM277	OM278-020	PVDF Syringe Filters, Sterile - OM278-020	om278-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	6200.00	6200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.992	2026-10-26 05:16:19.992
OM278-045	OM277	OM278-045	PVDF Syringe Filters, Sterile - OM278-045	om278-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	6200.00	6200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.992	2026-10-26 05:16:19.992
OM279-020	OM277	OM279-020	PVDF Syringe Filters, Sterile - OM279-020	om279-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	3600.00	3600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.992	2026-10-26 05:16:19.992
OM279-045	OM277	OM279-045	PVDF Syringe Filters, Sterile - OM279-045	om279-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	3600.00	3600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.992	2026-10-26 05:16:19.992
OM280-020	OM277	OM280-020	PVDF Syringe Filters, Sterile - OM280-020	om280-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.992	2026-10-26 05:16:19.992
OM280-045	OM277	OM280-045	PVDF Syringe Filters, Sterile - OM280-045	om280-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:19.992	2026-10-26 05:16:19.992
OM281-020	OM281	OM281-020	PVDF Syringe Filters, Non-Sterile - OM281-020	om281-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	6000.00	6000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:20.706	2026-10-26 05:16:20.706
OM281-045	OM281	OM281-045	PVDF Syringe Filters, Non-Sterile - OM281-045	om281-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	6000.00	6000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:20.706	2026-10-26 05:16:20.706
OM282-020	OM281	OM282-020	PVDF Syringe Filters, Non-Sterile - OM282-020	om282-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	2900.00	2900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:20.706	2026-10-26 05:16:20.706
OM282-045	OM281	OM282-045	PVDF Syringe Filters, Non-Sterile - OM282-045	om282-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	2900.00	2900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:20.706	2026-10-26 05:16:20.706
OM425-20	OM423	OM425-20	CN Membrane Disc Filter - OM425-20	om425-20	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20	100	1300.00	1300.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM283-020	OM281	OM283-020	PVDF Syringe Filters, Non-Sterile - OM283-020	om283-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:20.706	2026-10-26 05:16:20.706
OM283-045	OM281	OM283-045	PVDF Syringe Filters, Non-Sterile - OM283-045	om283-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:20.706	2026-10-26 05:16:20.706
OM284-020	OM281	OM284-020	PVDF Syringe Filters, Non-Sterile - OM284-020	om284-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	2600.00	2600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:20.706	2026-10-26 05:16:20.706
OM284-045	OM281	OM284-045	PVDF Syringe Filters, Non-Sterile - OM284-045	om284-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	2600.00	2600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:20.706	2026-10-26 05:16:20.706
OM285-020	OM285	OM285-020	PES Syringe Filters, Sterile - OM285-020	om285-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	5200.00	5200.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:21.474	2026-10-26 05:16:21.474
OM285-045	OM285	OM285-045	PES Syringe Filters, Sterile - OM285-045	om285-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	5200.00	5200.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:21.474	2026-10-26 05:16:21.474
OM286-020	OM285	OM286-020	PES Syringe Filters, Sterile - OM286-020	om286-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	6000.00	6000.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:21.474	2026-10-26 05:16:21.474
OM286-045	OM285	OM286-045	PES Syringe Filters, Sterile - OM286-045	om286-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	6000.00	6000.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:21.474	2026-10-26 05:16:21.474
OM287-020	OM285	OM287-020	PES Syringe Filters, Sterile - OM287-020	om287-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	3250.00	3250.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:21.474	2026-10-26 05:16:21.474
OM287-045	OM285	OM287-045	PES Syringe Filters, Sterile - OM287-045	om287-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	3250.00	3250.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:21.474	2026-10-26 05:16:21.474
OM288-020	OM285	OM288-020	PES Syringe Filters, Sterile - OM288-020	om288-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	4000.00	4000.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:21.474	2026-10-26 05:16:21.474
OM288-045	OM285	OM288-045	PES Syringe Filters, Sterile - OM288-045	om288-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	4000.00	4000.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:21.474	2026-10-26 05:16:21.474
OM289-020	OM289	OM289-020	PES Syringe Filters, Non-Sterile - OM289-020	om289-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:22.157	2026-10-26 05:16:22.157
OM289-045	OM289	OM289-045	PES Syringe Filters, Non-Sterile - OM289-045	om289-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:22.157	2026-10-26 05:16:22.157
OM290-020	OM289	OM290-020	PES Syringe Filters, Non-Sterile - OM290-020	om290-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	3500.00	3500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:22.157	2026-10-26 05:16:22.157
OM290-045	OM289	OM290-045	PES Syringe Filters, Non-Sterile - OM290-045	om290-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	3500.00	3500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:22.157	2026-10-26 05:16:22.157
OM291-020	OM289	OM291-020	PES Syringe Filters, Non-Sterile - OM291-020	om291-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	3600.00	3600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:22.157	2026-10-26 05:16:22.157
OM291-045	OM289	OM291-045	PES Syringe Filters, Non-Sterile - OM291-045	om291-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	3600.00	3600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:22.157	2026-10-26 05:16:22.157
OM292-020	OM289	OM292-020	PES Syringe Filters, Non-Sterile - OM292-020	om292-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	2800.00	2800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:22.157	2026-10-26 05:16:22.157
OM292-045	OM289	OM292-045	PES Syringe Filters, Non-Sterile - OM292-045	om292-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	2800.00	2800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:22.157	2026-10-26 05:16:22.157
OM293-020	OM293	OM293-020	PTFE Syringe Filters, Hydrophobic, Sterile - OM293-020	om293-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	6200.00	6200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:22.892	2026-10-26 05:16:22.892
OM425-45	OM423	OM425-45	CN Membrane Disc Filter - OM425-45	om425-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	1300.00	1300.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM293-045	OM293	OM293-045	PTFE Syringe Filters, Hydrophobic, Sterile - OM293-045	om293-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	6200.00	6200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:22.892	2026-10-26 05:16:22.892
OM294-020	OM293	OM294-020	PTFE Syringe Filters, Hydrophobic, Sterile - OM294-020	om294-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	6800.00	6800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:22.892	2026-10-26 05:16:22.892
OM294-045	OM293	OM294-045	PTFE Syringe Filters, Hydrophobic, Sterile - OM294-045	om294-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	6800.00	6800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:22.892	2026-10-26 05:16:22.892
OM295-020	OM293	OM295-020	PTFE Syringe Filters, Hydrophobic, Sterile - OM295-020	om295-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	4400.00	4400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:22.892	2026-10-26 05:16:22.892
OM295-045	OM293	OM295-045	PTFE Syringe Filters, Hydrophobic, Sterile - OM295-045	om295-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	4400.00	4400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:22.892	2026-10-26 05:16:22.892
OM296-020	OM293	OM296-020	PTFE Syringe Filters, Hydrophobic, Sterile - OM296-020	om296-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	4600.00	4600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:22.892	2026-10-26 05:16:22.892
OM296-045	OM293	OM296-045	PTFE Syringe Filters, Hydrophobic, Sterile - OM296-045	om296-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	4600.00	4600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:22.892	2026-10-26 05:16:22.892
OM297-020	OM297	OM297-020	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM297-020	om297-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	4800.00	4800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:23.612	2026-10-26 05:16:23.612
OM297-045	OM297	OM297-045	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM297-045	om297-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	4800.00	4800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:23.612	2026-10-26 05:16:23.612
OM298-020	OM297	OM298-020	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM298-020	om298-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:23.612	2026-10-26 05:16:23.612
OM298-045	OM297	OM298-045	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM298-045	om298-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:23.612	2026-10-26 05:16:23.612
OM299-020	OM297	OM299-020	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM299-020	om299-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:23.612	2026-10-26 05:16:23.612
OM299-045	OM297	OM299-045	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM299-045	om299-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:23.612	2026-10-26 05:16:23.612
OM300-020	OM297	OM300-020	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM300-020	om300-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	3500.00	3500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:23.612	2026-10-26 05:16:23.612
OM300-045	OM297	OM300-045	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM300-045	om300-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	3500.00	3500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:23.612	2026-10-26 05:16:23.612
OM301-020	OM301	OM301-020	PTFE Syringe Filters, Hydrophilic, Sterile - OM301-020	om301-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	9500.00	9500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:24.333	2026-10-26 05:16:24.333
OM301-045	OM301	OM301-045	PTFE Syringe Filters, Hydrophilic, Sterile - OM301-045	om301-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	9500.00	9500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:24.333	2026-10-26 05:16:24.333
OM302-020	OM301	OM302-020	PTFE Syringe Filters, Hydrophilic, Sterile - OM302-020	om302-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	5200.00	5200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:24.333	2026-10-26 05:16:24.333
OM302-045	OM301	OM302-045	PTFE Syringe Filters, Hydrophilic, Sterile - OM302-045	om302-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	5200.00	5200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:24.333	2026-10-26 05:16:24.333
OM303-020	OM301	OM303-020	PTFE Syringe Filters, Hydrophilic, Sterile - OM303-020	om303-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	5500.00	5500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:24.333	2026-10-26 05:16:24.333
OM303-045	OM301	OM303-045	PTFE Syringe Filters, Hydrophilic, Sterile - OM303-045	om303-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	5500.00	5500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:24.333	2026-10-26 05:16:24.333
OM304-020	OM304	OM304-020	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM304-020	om304-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	8500.00	8500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:25.074	2026-10-26 05:16:25.074
OM304-045	OM304	OM304-045	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM304-045	om304-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	8500.00	8500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:25.074	2026-10-26 05:16:25.074
OM305-020	OM304	OM305-020	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM305-020	om305-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	9000.00	9000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:25.074	2026-10-26 05:16:25.074
OM305-045	OM304	OM305-045	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM305-045	om305-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	9000.00	9000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:25.074	2026-10-26 05:16:25.074
OM306-020	OM304	OM306-020	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM306-020	om306-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	5000.00	5000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:25.074	2026-10-26 05:16:25.074
OM306-045	OM304	OM306-045	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM306-045	om306-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	5000.00	5000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:25.074	2026-10-26 05:16:25.074
OM307-010	OM307	OM307-010	Glass Fiber Syringe Filters - OM307-010	om307-010	{"Size/Dia (mm)": "13", "Filter Rating (µm)": "1.0"}	Size/Dia (mm): 13; Filter Rating (µm): 1.0	100	3500.00	3500.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:25.766	2026-10-26 05:16:25.766
OM307-016	OM307	OM307-016	Glass Fiber Syringe Filters - OM307-016	om307-016	{"Size/Dia (mm)": "13", "Filter Rating (µm)": "1.6"}	Size/Dia (mm): 13; Filter Rating (µm): 1.6	100	3500.00	3500.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:25.766	2026-10-26 05:16:25.766
OM308-010	OM307	OM308-010	Glass Fiber Syringe Filters - OM308-010	om308-010	{"Size/Dia (mm)": "25", "Filter Rating (µm)": "1.0"}	Size/Dia (mm): 25; Filter Rating (µm): 1.0	100	3650.00	3650.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:25.766	2026-10-26 05:16:25.766
OM308-016	OM307	OM308-016	Glass Fiber Syringe Filters - OM308-016	om308-016	{"Size/Dia (mm)": "25", "Filter Rating (µm)": "1.6"}	Size/Dia (mm): 25; Filter Rating (µm): 1.6	100	3650.00	3650.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:25.766	2026-10-26 05:16:25.766
OM309-010	OM307	OM309-010	Glass Fiber Syringe Filters - OM309-010	om309-010	{"Size/Dia (mm)": "33", "Filter Rating (µm)": "1.0"}	Size/Dia (mm): 33; Filter Rating (µm): 1.0	50	3000.00	3000.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:25.766	2026-10-26 05:16:25.766
OM309-016	OM307	OM309-016	Glass Fiber Syringe Filters - OM309-016	om309-016	{"Size/Dia (mm)": "33", "Filter Rating (µm)": "1.6"}	Size/Dia (mm): 33; Filter Rating (µm): 1.6	50	3000.00	3000.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:25.766	2026-10-26 05:16:25.766
OM310-020	OM310	OM310-020	MCE Syringe Filters, Sterile - OM310-020	om310-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:26.473	2026-10-26 05:16:26.473
OM310-045	OM310	OM310-045	MCE Syringe Filters, Sterile - OM310-045	om310-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:26.473	2026-10-26 05:16:26.473
OM311-020	OM310	OM311-020	MCE Syringe Filters, Sterile - OM311-020	om311-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:26.473	2026-10-26 05:16:26.473
OM311-045	OM310	OM311-045	MCE Syringe Filters, Sterile - OM311-045	om311-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:26.473	2026-10-26 05:16:26.473
OM312-020	OM310	OM312-020	MCE Syringe Filters, Sterile - OM312-020	om312-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:26.473	2026-10-26 05:16:26.473
OM312-045	OM310	OM312-045	MCE Syringe Filters, Sterile - OM312-045	om312-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:26.473	2026-10-26 05:16:26.473
OM313-020	OM310	OM313-020	MCE Syringe Filters, Sterile - OM313-020	om313-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:26.473	2026-10-26 05:16:26.473
OM313-045	OM310	OM313-045	MCE Syringe Filters, Sterile - OM313-045	om313-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:26.473	2026-10-26 05:16:26.473
OM314-020	OM314	OM314-020	MCE Syringe Filters, Non-Sterile - OM314-020	om314-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:27.195	2026-10-26 05:16:27.195
OM314-045	OM314	OM314-045	MCE Syringe Filters, Non-Sterile - OM314-045	om314-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:27.195	2026-10-26 05:16:27.195
OM315-020	OM314	OM315-020	MCE Syringe Filters, Non-Sterile - OM315-020	om315-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:27.195	2026-10-26 05:16:27.195
OM315-045	OM314	OM315-045	MCE Syringe Filters, Non-Sterile - OM315-045	om315-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:27.195	2026-10-26 05:16:27.195
OM316-020	OM314	OM316-020	MCE Syringe Filters, Non-Sterile - OM316-020	om316-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:27.195	2026-10-26 05:16:27.195
OM316-045	OM314	OM316-045	MCE Syringe Filters, Non-Sterile - OM316-045	om316-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:27.195	2026-10-26 05:16:27.195
OM317-020	OM314	OM317-020	MCE Syringe Filters, Non-Sterile - OM317-020	om317-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:27.195	2026-10-26 05:16:27.195
OM317-045	OM314	OM317-045	MCE Syringe Filters, Non-Sterile - OM317-045	om317-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:27.195	2026-10-26 05:16:27.195
OM351-020	OM351	OM351-020	Nylon Syringe Filters, Sterile - OM351-020	om351-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	6000.00	6000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:27.911	2026-10-26 05:16:27.911
OM351-045	OM351	OM351-045	Nylon Syringe Filters, Sterile - OM351-045	om351-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	6000.00	6000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:27.911	2026-10-26 05:16:27.911
OM352-020	OM351	OM352-020	Nylon Syringe Filters, Sterile - OM352-020	om352-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	3400.00	3400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:27.911	2026-10-26 05:16:27.911
OM352-045	OM351	OM352-045	Nylon Syringe Filters, Sterile - OM352-045	om352-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	3400.00	3400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:27.911	2026-10-26 05:16:27.911
OM353-020	OM351	OM353-020	Nylon Syringe Filters, Sterile - OM353-020	om353-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	3550.00	3550.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:27.911	2026-10-26 05:16:27.911
OM353-045	OM351	OM353-045	Nylon Syringe Filters, Sterile - OM353-045	om353-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	3500.00	3500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:27.911	2026-10-26 05:16:27.911
OM354-020	OM354	OM354-020	Nylon Syringe Filters, Non-Sterile - OM354-020	om354-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	1600.00	1600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:28.615	2026-10-26 05:16:28.615
OM354-045	OM354	OM354-045	Nylon Syringe Filters, Non-Sterile - OM354-045	om354-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	1600.00	1600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:28.615	2026-10-26 05:16:28.615
OM355-020	OM354	OM355-020	Nylon Syringe Filters, Non-Sterile - OM355-020	om355-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	1600.00	1600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:28.615	2026-10-26 05:16:28.615
OM355-045	OM354	OM355-045	Nylon Syringe Filters, Non-Sterile - OM355-045	om355-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	1600.00	1600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:28.615	2026-10-26 05:16:28.615
OM356-020	OM354	OM356-020	Nylon Syringe Filters, Non-Sterile - OM356-020	om356-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	2100.00	2100.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:28.615	2026-10-26 05:16:28.615
OM356-045	OM354	OM356-045	Nylon Syringe Filters, Non-Sterile - OM356-045	om356-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	2100.00	2100.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:28.615	2026-10-26 05:16:28.615
OM357-020	OM357	OM357-020	CA Syringe Filters, Sterile - OM357-020	om357-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	6800.00	6800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:29.371	2026-10-26 05:16:29.371
OM357-045	OM357	OM357-045	CA Syringe Filters, Sterile - OM357-045	om357-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	6800.00	6800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:29.371	2026-10-26 05:16:29.371
OM358-020	OM357	OM358-020	CA Syringe Filters, Sterile - OM358-020	om358-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:29.371	2026-10-26 05:16:29.371
OM358-045	OM357	OM358-045	CA Syringe Filters, Sterile - OM358-045	om358-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:29.371	2026-10-26 05:16:29.371
OM359-020	OM357	OM359-020	CA Syringe Filters, Sterile - OM359-020	om359-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	4400.00	4400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:29.371	2026-10-26 05:16:29.371
OM359-045	OM357	OM359-045	CA Syringe Filters, Sterile - OM359-045	om359-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	4400.00	4400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:29.371	2026-10-26 05:16:29.371
OM360-020	OM360	OM360-020	CA Syringe Filters, Non-Sterile - OM360-020	om360-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.064	2026-10-26 05:16:30.064
OM360-045	OM360	OM360-045	CA Syringe Filters, Non-Sterile - OM360-045	om360-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.064	2026-10-26 05:16:30.064
OM361-020	OM360	OM361-020	CA Syringe Filters, Non-Sterile - OM361-020	om361-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	5000.00	5000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.064	2026-10-26 05:16:30.064
OM361-045	OM360	OM361-045	CA Syringe Filters, Non-Sterile - OM361-045	om361-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	5000.00	5000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.064	2026-10-26 05:16:30.064
OM362-020	OM360	OM362-020	CA Syringe Filters, Non-Sterile - OM362-020	om362-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.064	2026-10-26 05:16:30.064
OM362-045	OM360	OM362-045	CA Syringe Filters, Non-Sterile - OM362-045	om362-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CA-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.064	2026-10-26 05:16:30.064
OM363-020	OM363	OM363-020	PVDF Syringe Filters, Sterile - OM363-020	om363-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	6200.00	6200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.769	2026-10-26 05:16:30.769
OM363-045	OM363	OM363-045	PVDF Syringe Filters, Sterile - OM363-045	om363-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	6200.00	6200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.769	2026-10-26 05:16:30.769
OM364-020	OM363	OM364-020	PVDF Syringe Filters, Sterile - OM364-020	om364-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	3600.00	3600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.769	2026-10-26 05:16:30.769
OM364-045	OM363	OM364-045	PVDF Syringe Filters, Sterile - OM364-045	om364-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	3600.00	3600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.769	2026-10-26 05:16:30.769
OM365-020	OM363	OM365-020	PVDF Syringe Filters, Sterile - OM365-020	om365-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.769	2026-10-26 05:16:30.769
OM365-045	OM363	OM365-045	PVDF Syringe Filters, Sterile - OM365-045	om365-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:30.769	2026-10-26 05:16:30.769
OM366-020	OM366	OM366-020	PVDF Syringe Filters, Non-Sterile - OM366-020	om366-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	2900.00	2900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:31.695	2026-10-26 05:16:31.695
OM366-045	OM366	OM366-045	PVDF Syringe Filters, Non-Sterile - OM366-045	om366-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	2900.00	2900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:31.695	2026-10-26 05:16:31.695
OM367-020	OM366	OM367-020	PVDF Syringe Filters, Non-Sterile - OM367-020	om367-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:31.695	2026-10-26 05:16:31.695
OM367-045	OM366	OM367-045	PVDF Syringe Filters, Non-Sterile - OM367-045	om367-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:31.695	2026-10-26 05:16:31.695
OM368-020	OM366	OM368-020	PVDF Syringe Filters, Non-Sterile - OM368-020	om368-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	2600.00	2600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:31.695	2026-10-26 05:16:31.695
OM368-045	OM366	OM368-045	PVDF Syringe Filters, Non-Sterile - OM368-045	om368-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	2600.00	2600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:31.695	2026-10-26 05:16:31.695
OM369-020	OM369	OM369-020	PES Syringe Filters, Sterile - OM369-020	om369-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	6000.00	6000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:32.481	2026-10-26 05:16:32.481
OM369-045	OM369	OM369-045	PES Syringe Filters, Sterile - OM369-045	om369-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	6000.00	6000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:32.481	2026-10-26 05:16:32.481
OM425-65	OM423	OM425-65	CN Membrane Disc Filter - OM425-65	om425-65	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.65"}	Size/Dia (mm): 47; Micro Rating (µm): 0.65	100	2000.00	2000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM370-020	OM369	OM370-020	PES Syringe Filters, Sterile - OM370-020	om370-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	3250.00	3250.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:32.481	2026-10-26 05:16:32.481
OM370-045	OM369	OM370-045	PES Syringe Filters, Sterile - OM370-045	om370-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	3250.00	3250.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:32.481	2026-10-26 05:16:32.481
OM371-020	OM369	OM371-020	PES Syringe Filters, Sterile - OM371-020	om371-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:32.481	2026-10-26 05:16:32.481
OM371-045	OM369	OM371-045	PES Syringe Filters, Sterile - OM371-045	om371-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:32.481	2026-10-26 05:16:32.481
OM372-020	OM372	OM372-020	PES Syringe Filters, Non-Sterile - OM372-020	om372-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	3500.00	3500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:33.166	2026-10-26 05:16:33.166
OM372-045	OM372	OM372-045	PES Syringe Filters, Non-Sterile - OM372-045	om372-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	3500.00	3500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:33.166	2026-10-26 05:16:33.166
OM373-020	OM372	OM373-020	PES Syringe Filters, Non-Sterile - OM373-020	om373-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	3600.00	3600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:33.166	2026-10-26 05:16:33.166
OM373-045	OM372	OM373-045	PES Syringe Filters, Non-Sterile - OM373-045	om373-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	3600.00	3600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:33.166	2026-10-26 05:16:33.166
OM374-020	OM372	OM374-020	PES Syringe Filters, Non-Sterile - OM374-020	om374-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	2800.00	2800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:33.166	2026-10-26 05:16:33.166
OM374-045	OM372	OM374-045	PES Syringe Filters, Non-Sterile - OM374-045	om374-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	2800.00	2800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:33.166	2026-10-26 05:16:33.166
OM375-020	OM375	OM375-020	PTFE Syringe Filters, Hydrophobic, Sterile - OM375-020	om375-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	6800.00	6800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:33.866	2026-10-26 05:16:33.866
OM375-045	OM375	OM375-045	PTFE Syringe Filters, Hydrophobic, Sterile - OM375-045	om375-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	6800.00	6800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:33.866	2026-10-26 05:16:33.866
OM376-020	OM375	OM376-020	PTFE Syringe Filters, Hydrophobic, Sterile - OM376-020	om376-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	4400.00	4400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:33.866	2026-10-26 05:16:33.866
OM376-045	OM375	OM376-045	PTFE Syringe Filters, Hydrophobic, Sterile - OM376-045	om376-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	4400.00	4400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:33.866	2026-10-26 05:16:33.866
OM377-020	OM375	OM377-020	PTFE Syringe Filters, Hydrophobic, Sterile - OM377-020	om377-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	4600.00	4600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:33.866	2026-10-26 05:16:33.866
OM377-045	OM375	OM377-045	PTFE Syringe Filters, Hydrophobic, Sterile - OM377-045	om377-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	4600.00	4600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Sterile.webp"]	2026-10-26 05:16:33.866	2026-10-26 05:16:33.866
OM378-020	OM378	OM378-020	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM378-020	om378-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:34.558	2026-10-26 05:16:34.558
OM378-045	OM378	OM378-045	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM378-045	om378-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:34.558	2026-10-26 05:16:34.558
OM379-020	OM378	OM379-020	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM379-020	om379-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:34.558	2026-10-26 05:16:34.558
OM379-045	OM378	OM379-045	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM379-045	om379-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:34.558	2026-10-26 05:16:34.558
OM380-020	OM378	OM380-020	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM380-020	om380-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	3500.00	3500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:34.558	2026-10-26 05:16:34.558
OM380-045	OM378	OM380-045	PTFE Syringe Filters, Hydrophobic, Non-Sterile - OM380-045	om380-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	3500.00	3500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophobic-Non-Sterile.webp"]	2026-10-26 05:16:34.558	2026-10-26 05:16:34.558
OM381-020	OM381	OM381-020	PTFE Syringe Filters, Hydrophilic, Sterile - OM381-020	om381-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	9500.00	9500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:35.268	2026-10-26 05:16:35.268
OM381-045	OM381	OM381-045	PTFE Syringe Filters, Hydrophilic, Sterile - OM381-045	om381-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	9500.00	9500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:35.268	2026-10-26 05:16:35.268
OM382-020	OM381	OM382-020	PTFE Syringe Filters, Hydrophilic, Sterile - OM382-020	om382-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	5200.00	5200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:35.268	2026-10-26 05:16:35.268
OM382-045	OM381	OM382-045	PTFE Syringe Filters, Hydrophilic, Sterile - OM382-045	om382-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	5200.00	5200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:35.268	2026-10-26 05:16:35.268
OM383-020	OM381	OM383-020	PTFE Syringe Filters, Hydrophilic, Sterile - OM383-020	om383-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	5500.00	5500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:35.268	2026-10-26 05:16:35.268
OM383-045	OM381	OM383-045	PTFE Syringe Filters, Hydrophilic, Sterile - OM383-045	om383-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	5500.00	5500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/Hydrophilic-PTFE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:35.268	2026-10-26 05:16:35.268
OM384-020	OM384	OM384-020	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM384-020	om384-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	8500.00	8500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:35.936	2026-10-26 05:16:35.936
OM384-045	OM384	OM384-045	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM384-045	om384-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	8500.00	8500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:35.936	2026-10-26 05:16:35.936
OM385-020	OM384	OM385-020	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM385-020	om385-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	9000.00	9000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:35.936	2026-10-26 05:16:35.936
OM385-045	OM384	OM385-045	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM385-045	om385-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	9000.00	9000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:35.936	2026-10-26 05:16:35.936
OM386-020	OM384	OM386-020	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM386-020	om386-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	5000.00	5000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:35.936	2026-10-26 05:16:35.936
OM386-045	OM384	OM386-045	PTFE Syringe Filters, Hydrophilic, Non-Sterile - OM386-045	om386-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	5000.00	5000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Syringe-Filters-Hydrophilic-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp"]	2026-10-26 05:16:35.936	2026-10-26 05:16:35.936
OM387-020	OM387	OM387-020	MCE Syringe Filters, Sterile - OM387-020	om387-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:36.639	2026-10-26 05:16:36.639
OM387-045	OM387	OM387-045	MCE Syringe Filters, Sterile - OM387-045	om387-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:36.639	2026-10-26 05:16:36.639
OM425-80	OM423	OM425-80	CN Membrane Disc Filter - OM425-80	om425-80	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.80"}	Size/Dia (mm): 47; Micro Rating (µm): 0.80	100	1400.00	1400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM388-020	OM387	OM388-020	MCE Syringe Filters, Sterile - OM388-020	om388-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:36.639	2026-10-26 05:16:36.639
OM388-045	OM387	OM388-045	MCE Syringe Filters, Sterile - OM388-045	om388-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:36.639	2026-10-26 05:16:36.639
OM389-020	OM387	OM389-020	MCE Syringe Filters, Sterile - OM389-020	om389-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:36.639	2026-10-26 05:16:36.639
OM389-045	OM387	OM389-045	MCE Syringe Filters, Sterile - OM389-045	om389-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:36.639	2026-10-26 05:16:36.639
OM390-020	OM387	OM390-020	MCE Syringe Filters, Sterile - OM390-020	om390-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:36.639	2026-10-26 05:16:36.639
OM390-045	OM387	OM390-045	MCE Syringe Filters, Sterile - OM390-045	om390-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Sterile.webp"]	2026-10-26 05:16:36.639	2026-10-26 05:16:36.639
OM391-020	OM391	OM391-020	MCE Syringe Filters, Non-Sterile - OM391-020	om391-020	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 4; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:37.333	2026-10-26 05:16:37.333
OM391-045	OM391	OM391-045	MCE Syringe Filters, Non-Sterile - OM391-045	om391-045	{"Size/Dia (mm)": "4", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 4; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:37.333	2026-10-26 05:16:37.333
OM392-020	OM391	OM392-020	MCE Syringe Filters, Non-Sterile - OM392-020	om392-020	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:37.333	2026-10-26 05:16:37.333
OM392-045	OM391	OM392-045	MCE Syringe Filters, Non-Sterile - OM392-045	om392-045	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:37.333	2026-10-26 05:16:37.333
OM393-020	OM391	OM393-020	MCE Syringe Filters, Non-Sterile - OM393-020	om393-020	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:37.333	2026-10-26 05:16:37.333
OM393-045	OM391	OM393-045	MCE Syringe Filters, Non-Sterile - OM393-045	om393-045	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:37.333	2026-10-26 05:16:37.333
OM394-020	OM391	OM394-020	MCE Syringe Filters, Non-Sterile - OM394-020	om394-020	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 33; Micro Rating (µm): 0.20	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:37.333	2026-10-26 05:16:37.333
OM394-045	OM391	OM394-045	MCE Syringe Filters, Non-Sterile - OM394-045	om394-045	{"Size/Dia (mm)": "33", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 33; Micro Rating (µm): 0.45	50	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile-with-Micro-glass-Fiber-Pre-filter.webp", "https://omsonslabs.com/wp-content/uploads/MCE-Syringe-Filters-Non-Sterile.webp"]	2026-10-26 05:16:37.333	2026-10-26 05:16:37.333
OM318-020	OM318	OM318-020	Double Layered Syringe Filters, Nylon, Sterile - OM318-020	om318-020	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.20	100	8000.00	8000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Nylon-Sterile.webp"]	2026-10-26 05:16:38.034	2026-10-26 05:16:38.034
OM318-045	OM318	OM318-045	Double Layered Syringe Filters, Nylon, Sterile - OM318-045	om318-045	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.45	100	8000.00	8000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Nylon-Sterile.webp"]	2026-10-26 05:16:38.034	2026-10-26 05:16:38.034
OM319-020	OM318	OM319-020	Double Layered Syringe Filters, Nylon, Sterile - OM319-020	om319-020	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.20	50	4600.00	4600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Nylon-Sterile.webp"]	2026-10-26 05:16:38.034	2026-10-26 05:16:38.034
OM319-045	OM318	OM319-045	Double Layered Syringe Filters, Nylon, Sterile - OM319-045	om319-045	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.45	50	4600.00	4600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Nylon-Sterile.webp"]	2026-10-26 05:16:38.034	2026-10-26 05:16:38.034
OM320-020	OM320	OM320-020	Double Layered Syringe Filters, Nylon, Non-Sterile - OM320-020	om320-020	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.20	100	4200.00	4200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Nylon-Non-Sterile.webp"]	2026-10-26 05:16:38.748	2026-10-26 05:16:38.748
OM320-045	OM320	OM320-045	Double Layered Syringe Filters, Nylon, Non-Sterile - OM320-045	om320-045	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.45	100	4200.00	4200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Nylon-Non-Sterile.webp"]	2026-10-26 05:16:38.748	2026-10-26 05:16:38.748
OM321-020	OM320	OM321-020	Double Layered Syringe Filters, Nylon, Non-Sterile - OM321-020	om321-020	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.20	100	5200.00	5200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Nylon-Non-Sterile.webp"]	2026-10-26 05:16:38.748	2026-10-26 05:16:38.748
OM321-045	OM320	OM321-045	Double Layered Syringe Filters, Nylon, Non-Sterile - OM321-045	om321-045	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.45	100	5200.00	5200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Nylon-Non-Sterile.webp"]	2026-10-26 05:16:38.748	2026-10-26 05:16:38.748
OM322-020	OM322	OM322-020	Double Layered Syringe Filters, PES, Sterile - OM322-020	om322-020	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.20	100	8000.00	8000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PES-Sterile.webp"]	2026-10-26 05:16:39.456	2026-10-26 05:16:39.456
OM322-045	OM322	OM322-045	Double Layered Syringe Filters, PES, Sterile - OM322-045	om322-045	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.45	100	8000.00	8000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PES-Sterile.webp"]	2026-10-26 05:16:39.456	2026-10-26 05:16:39.456
OM323-020	OM322	OM323-020	Double Layered Syringe Filters, PES, Sterile - OM323-020	om323-020	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.20	50	4600.00	4600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PES-Sterile.webp"]	2026-10-26 05:16:39.456	2026-10-26 05:16:39.456
OM323-045	OM322	OM323-045	Double Layered Syringe Filters, PES, Sterile - OM323-045	om323-045	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.45	50	4600.00	4600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PES-Sterile.webp"]	2026-10-26 05:16:39.456	2026-10-26 05:16:39.456
OM324-020	OM324	OM324-020	Double Layered Syringe Filters, PES, Non-Sterile - OM324-020	om324-020	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.20	100	6400.00	6400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PES-Non-Sterile.webp"]	2026-10-26 05:16:40.157	2026-10-26 05:16:40.157
OM324-045	OM324	OM324-045	Double Layered Syringe Filters, PES, Non-Sterile - OM324-045	om324-045	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.45	100	6400.00	6400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PES-Non-Sterile.webp"]	2026-10-26 05:16:40.157	2026-10-26 05:16:40.157
OM325-020	OM324	OM325-020	Double Layered Syringe Filters, PES, Non-Sterile - OM325-020	om325-020	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.20	100	6500.00	6500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PES-Non-Sterile.webp"]	2026-10-26 05:16:40.157	2026-10-26 05:16:40.157
OM325-045	OM324	OM325-045	Double Layered Syringe Filters, PES, Non-Sterile - OM325-045	om325-045	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.45	100	6500.00	6500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PES-Non-Sterile.webp"]	2026-10-26 05:16:40.157	2026-10-26 05:16:40.157
OM326-020	OM326	OM326-020	Double Layered Syringe Filters, PVDF, Sterile - OM326-020	om326-020	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.20	100	8800.00	8800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PVDF-Sterile.webp"]	2026-10-26 05:16:40.853	2026-10-26 05:16:40.853
OM326-045	OM326	OM326-045	Double Layered Syringe Filters, PVDF, Sterile - OM326-045	om326-045	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.45	100	8800.00	8800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PVDF-Sterile.webp"]	2026-10-26 05:16:40.853	2026-10-26 05:16:40.853
OM327-020	OM326	OM327-020	Double Layered Syringe Filters, PVDF, Sterile - OM327-020	om327-020	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.20	50	4400.00	4400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PVDF-Sterile.webp"]	2026-10-26 05:16:40.853	2026-10-26 05:16:40.853
OM327-045	OM326	OM327-045	Double Layered Syringe Filters, PVDF, Sterile - OM327-045	om327-045	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.45	50	4400.00	4400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PVDF-Sterile.webp"]	2026-10-26 05:16:40.853	2026-10-26 05:16:40.853
OM328-020	OM328	OM328-020	Double Layered Syringe Filters, PVDF, Non-Sterile - OM328-020	om328-020	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.20	100	5400.00	5400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PVDF-Non-Sterile.webp"]	2026-10-26 05:16:41.576	2026-10-26 05:16:41.576
OM328-045	OM328	OM328-045	Double Layered Syringe Filters, PVDF, Non-Sterile - OM328-045	om328-045	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.45	100	5400.00	5400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PVDF-Non-Sterile.webp"]	2026-10-26 05:16:41.576	2026-10-26 05:16:41.576
OM329-020	OM328	OM329-020	Double Layered Syringe Filters, PVDF, Non-Sterile - OM329-020	om329-020	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.20	100	6400.00	6400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PVDF-Non-Sterile.webp"]	2026-10-26 05:16:41.576	2026-10-26 05:16:41.576
OM329-045	OM328	OM329-045	Double Layered Syringe Filters, PVDF, Non-Sterile - OM329-045	om329-045	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.45	100	6400.00	6400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-PVDF-Non-Sterile.webp"]	2026-10-26 05:16:41.576	2026-10-26 05:16:41.576
OM330-020	OM330	OM330-020	Double Layered Syringe Filters, Hydrophobic PTFE, Sterile - OM330-020	om330-020	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.20	100	10000.00	10000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophobic-PTFE-Sterile.webp"]	2026-10-26 05:16:42.292	2026-10-26 05:16:42.292
OM330-045	OM330	OM330-045	Double Layered Syringe Filters, Hydrophobic PTFE, Sterile - OM330-045	om330-045	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.45	100	10000.00	10000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophobic-PTFE-Sterile.webp"]	2026-10-26 05:16:42.292	2026-10-26 05:16:42.292
OM331-020	OM330	OM331-020	Double Layered Syringe Filters, Hydrophobic PTFE, Sterile - OM331-020	om331-020	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.20	50	5200.00	5200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophobic-PTFE-Sterile.webp"]	2026-10-26 05:16:42.292	2026-10-26 05:16:42.292
OM331-045	OM330	OM331-045	Double Layered Syringe Filters, Hydrophobic PTFE, Sterile - OM331-045	om331-045	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.45	50	5200.00	5200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophobic-PTFE-Sterile.webp"]	2026-10-26 05:16:42.292	2026-10-26 05:16:42.292
OM332-020	OM332	OM332-020	Double Layered Syringe Filters, Hydrophobic PTFE, Non-Sterile - OM332-020	om332-020	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.20	100	6200.00	6200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophobic-PTFE-Non-Sterile.webp"]	2026-10-26 05:16:42.998	2026-10-26 05:16:42.998
OM332-045	OM332	OM332-045	Double Layered Syringe Filters, Hydrophobic PTFE, Non-Sterile - OM332-045	om332-045	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.45	100	6200.00	6200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophobic-PTFE-Non-Sterile.webp"]	2026-10-26 05:16:42.998	2026-10-26 05:16:42.998
OM333-020	OM332	OM333-020	Double Layered Syringe Filters, Hydrophobic PTFE, Non-Sterile - OM333-020	om333-020	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.20	100	6400.00	6400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophobic-PTFE-Non-Sterile.webp"]	2026-10-26 05:16:42.998	2026-10-26 05:16:42.998
OM333-045	OM332	OM333-045	Double Layered Syringe Filters, Hydrophobic PTFE, Non-Sterile - OM333-045	om333-045	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.45	100	6400.00	6400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophobic-PTFE-Non-Sterile.webp"]	2026-10-26 05:16:42.998	2026-10-26 05:16:42.998
OM334-020	OM334	OM334-020	Double Layered Syringe Filters, Hydrophilic PTFE, Sterile - OM334-020	om334-020	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.20	100	9600.00	9600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophilic-PTFE-Sterile.webp"]	2026-10-26 05:16:43.753	2026-10-26 05:16:43.753
OM334-045	OM334	OM334-045	Double Layered Syringe Filters, Hydrophilic PTFE, Sterile - OM334-045	om334-045	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.45	100	9600.00	9600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophilic-PTFE-Sterile.webp"]	2026-10-26 05:16:43.753	2026-10-26 05:16:43.753
OM335-020	OM334	OM335-020	Double Layered Syringe Filters, Hydrophilic PTFE, Sterile - OM335-020	om335-020	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.20	50	5000.00	5000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophilic-PTFE-Sterile.webp"]	2026-10-26 05:16:43.753	2026-10-26 05:16:43.753
OM335-045	OM334	OM335-045	Double Layered Syringe Filters, Hydrophilic PTFE, Sterile - OM335-045	om335-045	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.45	50	5000.00	5000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophilic-PTFE-Sterile.webp"]	2026-10-26 05:16:43.753	2026-10-26 05:16:43.753
OM336-020	OM336	OM336-020	Double Layered Syringe Filters, Hydrophilic PTFE, Non-Sterile - OM336-020	om336-020	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.20	100	8800.00	8800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophilic-PTFE-Non-Sterile.webp"]	2026-10-26 05:16:44.494	2026-10-26 05:16:44.494
OM336-045	OM336	OM336-045	Double Layered Syringe Filters, Hydrophilic PTFE, Non-Sterile - OM336-045	om336-045	{"Size/Dia (mm)": "13", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 13; Membrane Rating (µm): 0.45	100	8800.00	8800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophilic-PTFE-Non-Sterile.webp"]	2026-10-26 05:16:44.494	2026-10-26 05:16:44.494
OM337-020	OM336	OM337-020	Double Layered Syringe Filters, Hydrophilic PTFE, Non-Sterile - OM337-020	om337-020	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.20"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.20	50	9200.00	9200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophilic-PTFE-Non-Sterile.webp"]	2026-10-26 05:16:44.494	2026-10-26 05:16:44.494
OM337-045	OM336	OM337-045	Double Layered Syringe Filters, Hydrophilic PTFE, Non-Sterile - OM337-045	om337-045	{"Size/Dia (mm)": "25", "Membrane Rating (µm)": "0.45"}	Size/Dia (mm): 25; Membrane Rating (µm): 0.45	50	9200.00	9200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Double-Layered-Syringe-Filters-Hydrophilic-PTFE-Non-Sterile.webp"]	2026-10-26 05:16:44.494	2026-10-26 05:16:44.494
OM521-01	OM521	OM521-01	PuriCap™ PES-PP Filter - OM521-01	om521-01	{"Variant": "Connection Type", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "-"}	Variant: Connection Type; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM521-01-02	OM521	OM521-01-02	PuriCap™ PES-PP Filter - OM521-01-02	om521-01-02	{"Variant": "Connection Type", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "0.2"}	Variant: Connection Type; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.2	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM521-01-045	OM521	OM521-01-045	PuriCap™ PES-PP Filter - OM521-01-045	om521-01-045	{"Variant": "Connection Type", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "0.45"}	Variant: Connection Type; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM521-02	OM521	OM521-02	PuriCap™ PES-PP Filter - OM521-02	om521-02	{"Variant": "Connection Type", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-"}	Variant: Connection Type; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM425-120	OM423	OM425-120	CN Membrane Disc Filter - OM425-120	om425-120	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "1.20"}	Size/Dia (mm): 47; Micro Rating (µm): 1.20	100	1400.00	1400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM521-02-045	OM521	OM521-02-045	PuriCap™ PES-PP Filter - OM521-02-045	om521-02-045	{"Variant": "Connection Type", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45"}	Variant: Connection Type; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM521-02-065	OM521	OM521-02-065	PuriCap™ PES-PP Filter - OM521-02-065	om521-02-065	{"Variant": "Connection Type", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.65"}	Variant: Connection Type; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.65	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM521-02-08	OM521	OM521-02-08	PuriCap™ PES-PP Filter - OM521-02-08	om521-02-08	{"Variant": "Connection Type", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.8"}	Variant: Connection Type; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM521-045	OM521	OM521-045	PuriCap™ PES-PP Filter - OM521-045	om521-045	{"Variant": "Connection Type", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-"}	Variant: Connection Type; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM521-045-065	OM521	OM521-045-065	PuriCap™ PES-PP Filter - OM521-045-065	om521-045-065	{"Variant": "Connection Type", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.65"}	Variant: Connection Type; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.65	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM521-045-08	OM521	OM521-045-08	PuriCap™ PES-PP Filter - OM521-045-08	om521-045-08	{"Variant": "Connection Type", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.8"}	Variant: Connection Type; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.196	2026-10-26 05:16:45.196
OM522-01	OM522	OM522-01	PuriCap™ PVDF-PP Filter - OM522-01	om522-01	{"Variant": "Connection Type", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "-"}	Variant: Connection Type; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.893	2026-10-26 05:16:45.893
OM522-01-02	OM522	OM522-01-02	PuriCap™ PVDF-PP Filter - OM522-01-02	om522-01-02	{"Variant": "Connection Type", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "0.2"}	Variant: Connection Type; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.2	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.893	2026-10-26 05:16:45.893
OM522-01-045	OM522	OM522-01-045	PuriCap™ PVDF-PP Filter - OM522-01-045	om522-01-045	{"Variant": "Connection Type", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "0.45"}	Variant: Connection Type; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.893	2026-10-26 05:16:45.893
OM522-02	OM522	OM522-02	PuriCap™ PVDF-PP Filter - OM522-02	om522-02	{"Variant": "Connection Type", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-"}	Variant: Connection Type; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.893	2026-10-26 05:16:45.893
OM522-02-045	OM522	OM522-02-045	PuriCap™ PVDF-PP Filter - OM522-02-045	om522-02-045	{"Variant": "Connection Type", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45"}	Variant: Connection Type; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.893	2026-10-26 05:16:45.893
OM522-02-08	OM522	OM522-02-08	PuriCap™ PVDF-PP Filter - OM522-02-08	om522-02-08	{"Variant": "Connection Type", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.8"}	Variant: Connection Type; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.893	2026-10-26 05:16:45.893
OM522-045	OM522	OM522-045	PuriCap™ PVDF-PP Filter - OM522-045	om522-045	{"Variant": "Connection Type", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-"}	Variant: Connection Type; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.893	2026-10-26 05:16:45.893
OM522-045-08	OM522	OM522-045-08	PuriCap™ PVDF-PP Filter - OM522-045-08	om522-045-08	{"Variant": "Connection Type", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.8"}	Variant: Connection Type; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:45.893	2026-10-26 05:16:45.893
OM523-02	OM523	OM523-02	PuriCap™ PVDF-PP Filter - OM523-02	om523-02	{"Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-"}	Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:46.591	2026-10-26 05:16:46.591
OM524-02	OM524	OM524-02	PuriCap™ PTFE-PP Filter - OM524-02	om524-02	{"Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-"}	Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:47.351	2026-10-26 05:16:47.351
OM524-045	OM524	OM524-045	PuriCap™ PTFE-PP Filter - OM524-045	om524-045	{"Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-"}	Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:47.351	2026-10-26 05:16:47.351
OM401-20	OM401	OM401-20	Nylon Membrane Disc Filter - OM401-20	om401-20	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	1050.00	1050.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM401-45	OM401	OM401-45	Nylon Membrane Disc Filter - OM401-45	om401-45	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	1050.00	1050.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM402-20	OM401	OM402-20	Nylon Membrane Disc Filter - OM402-20	om402-20	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	1400.00	1400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM402-45	OM401	OM402-45	Nylon Membrane Disc Filter - OM402-45	om402-45	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	1400.00	1400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM403-20	OM401	OM403-20	Nylon Membrane Disc Filter - OM403-20	om403-20	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20	100	1500.00	1500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM403-45	OM401	OM403-45	Nylon Membrane Disc Filter - OM403-45	om403-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	1500.00	1500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM404-20	OM401	OM404-20	Nylon Membrane Disc Filter - OM404-20	om404-20	{"Size/Dia (mm)": "90", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 90; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM404-45	OM401	OM404-45	Nylon Membrane Disc Filter - OM404-45	om404-45	{"Size/Dia (mm)": "90", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 90; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM405-20	OM401	OM405-20	Nylon Membrane Disc Filter - OM405-20	om405-20	{"Size/Dia (mm)": "142", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 142; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM405-45	OM401	OM405-45	Nylon Membrane Disc Filter - OM405-45	om405-45	{"Size/Dia (mm)": "142", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 142; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM406-20	OM401	OM406-20	Nylon Membrane Disc Filter - OM406-20	om406-20	{"Size/Dia (mm)": "293", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 293; Micro Rating (µm): 0.20	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM406-45	OM401	OM406-45	Nylon Membrane Disc Filter - OM406-45	om406-45	{"Size/Dia (mm)": "293", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 293; Micro Rating (µm): 0.45	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/Nylon-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.196	2026-10-26 05:16:48.196
OM407-20	OM407	OM407-20	PVDF Membrane Disc Filter - OM407-20	om407-20	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	1800.00	1800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.89	2026-10-26 05:16:48.89
OM407-45	OM407	OM407-45	PVDF Membrane Disc Filter - OM407-45	om407-45	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	1800.00	1800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.89	2026-10-26 05:16:48.89
OM408-20	OM407	OM408-20	PVDF Membrane Disc Filter - OM408-20	om408-20	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	2200.00	2200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.89	2026-10-26 05:16:48.89
OM408-45	OM407	OM408-45	PVDF Membrane Disc Filter - OM408-45	om408-45	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	2200.00	2200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.89	2026-10-26 05:16:48.89
OM409-20	OM407	OM409-20	PVDF Membrane Disc Filter - OM409-20	om409-20	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20	100	3400.00	3400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.89	2026-10-26 05:16:48.89
OM409-45	OM407	OM409-45	PVDF Membrane Disc Filter - OM409-45	om409-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	3400.00	3400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:48.89	2026-10-26 05:16:48.89
OM410-20	OM410	OM410-20	PTFE Membrane Disc Filter, Hydrophilic - OM410-20	om410-20	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	4200.00	4200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophilic.webp"]	2026-10-26 05:16:49.618	2026-10-26 05:16:49.618
OM410-45	OM410	OM410-45	PTFE Membrane Disc Filter, Hydrophilic - OM410-45	om410-45	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	4200.00	4200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophilic.webp"]	2026-10-26 05:16:49.618	2026-10-26 05:16:49.618
OM411-20	OM410	OM411-20	PTFE Membrane Disc Filter, Hydrophilic - OM411-20	om411-20	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	4900.00	4900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophilic.webp"]	2026-10-26 05:16:49.618	2026-10-26 05:16:49.618
OM411-45	OM410	OM411-45	PTFE Membrane Disc Filter, Hydrophilic - OM411-45	om411-45	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	4900.00	4900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophilic.webp"]	2026-10-26 05:16:49.618	2026-10-26 05:16:49.618
OM412-20	OM410	OM412-20	PTFE Membrane Disc Filter, Hydrophilic - OM412-20	om412-20	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20	100	9400.00	9400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophilic.webp"]	2026-10-26 05:16:49.618	2026-10-26 05:16:49.618
OM412-45	OM410	OM412-45	PTFE Membrane Disc Filter, Hydrophilic - OM412-45	om412-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	9400.00	9400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophilic.webp"]	2026-10-26 05:16:49.618	2026-10-26 05:16:49.618
OM413-20	OM413	OM413-20	PTFE Membrane Disc Filter, Hydrophobic - OM413-20	om413-20	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	1900.00	1900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophobic.webp"]	2026-10-26 05:16:50.336	2026-10-26 05:16:50.336
OM413-45	OM413	OM413-45	PTFE Membrane Disc Filter, Hydrophobic - OM413-45	om413-45	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	1900.00	1900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophobic.webp"]	2026-10-26 05:16:50.336	2026-10-26 05:16:50.336
OM414-20	OM413	OM414-20	PTFE Membrane Disc Filter, Hydrophobic - OM414-20	om414-20	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	2300.00	2300.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophobic.webp"]	2026-10-26 05:16:50.336	2026-10-26 05:16:50.336
OM414-45	OM413	OM414-45	PTFE Membrane Disc Filter, Hydrophobic - OM414-45	om414-45	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	2300.00	2300.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophobic.webp"]	2026-10-26 05:16:50.336	2026-10-26 05:16:50.336
OM415-20	OM413	OM415-20	PTFE Membrane Disc Filter, Hydrophobic - OM415-20	om415-20	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20	100	8100.00	8100.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophobic.webp"]	2026-10-26 05:16:50.336	2026-10-26 05:16:50.336
OM415-45	OM413	OM415-45	PTFE Membrane Disc Filter, Hydrophobic - OM415-45	om415-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	8100.00	8100.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PTFE-Membrane-Disc-Filter-Hydrophobic.webp"]	2026-10-26 05:16:50.336	2026-10-26 05:16:50.336
OM416-20	OM416	OM416-20	PES Membrane Disc Filter - OM416-20	om416-20	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	1700.00	1700.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.073	2026-10-26 05:16:51.073
OM416-45	OM416	OM416-45	PES Membrane Disc Filter - OM416-45	om416-45	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	1700.00	1700.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.073	2026-10-26 05:16:51.073
OM417-20	OM416	OM417-20	PES Membrane Disc Filter - OM417-20	om417-20	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	2400.00	2400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.073	2026-10-26 05:16:51.073
OM417-45	OM416	OM417-45	PES Membrane Disc Filter - OM417-45	om417-45	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	2400.00	2400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.073	2026-10-26 05:16:51.073
OM418-20	OM416	OM418-20	PES Membrane Disc Filter - OM418-20	om418-20	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.073	2026-10-26 05:16:51.073
OM418-45	OM416	OM418-45	PES Membrane Disc Filter - OM418-45	om418-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.073	2026-10-26 05:16:51.073
OM419-20	OM419	OM419-20	Glass Fiber Membrane Disc Filter - OM419-20	om419-20	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	4450.00	4450.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.772	2026-10-26 05:16:51.772
OM419-30	OM419	OM419-30	Glass Fiber Membrane Disc Filter - OM419-30	om419-30	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.30"}	Size/Dia (mm): 13; Micro Rating (µm): 0.30	100	4000.00	4000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.772	2026-10-26 05:16:51.772
OM420-20	OM419	OM420-20	Glass Fiber Membrane Disc Filter - OM420-20	om420-20	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	4630.00	4630.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.772	2026-10-26 05:16:51.772
OM421-20	OM419	OM421-20	Glass Fiber Membrane Disc Filter - OM421-20	om421-20	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20	100	7800.00	7800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.772	2026-10-26 05:16:51.772
OM421-45	OM419	OM421-45	Glass Fiber Membrane Disc Filter - OM421-45	om421-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	6800.00	6800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.772	2026-10-26 05:16:51.772
OM422-20	OM419	OM422-20	Glass Fiber Membrane Disc Filter - OM422-20	om422-20	{"Size/Dia (mm)": "50", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 50; Micro Rating (µm): 0.20	100	8200.00	8200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PES-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:51.772	2026-10-26 05:16:51.772
OM423-20	OM423	OM423-20	CN Membrane Disc Filter - OM423-20	om423-20	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 13; Micro Rating (µm): 0.20	100	1050.00	1050.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM423-45	OM423	OM423-45	CN Membrane Disc Filter - OM423-45	om423-45	{"Size/Dia (mm)": "13", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 13; Micro Rating (µm): 0.45	100	1050.00	1050.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM424-10	OM423	OM424-10	CN Membrane Disc Filter - OM424-10	om424-10	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.10"}	Size/Dia (mm): 25; Micro Rating (µm): 0.10	100	2000.00	2000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM424-20	OM423	OM424-20	CN Membrane Disc Filter - OM424-20	om424-20	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 25; Micro Rating (µm): 0.20	100	1100.00	1100.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM424-45	OM423	OM424-45	CN Membrane Disc Filter - OM424-45	om424-45	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 25; Micro Rating (µm): 0.45	100	1100.00	1100.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM424-80	OM423	OM424-80	CN Membrane Disc Filter - OM424-80	om424-80	{"Size/Dia (mm)": "25", "Micro Rating (µm)": "0.80"}	Size/Dia (mm): 25; Micro Rating (µm): 0.80	100	1200.00	1200.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM425-10	OM423	OM425-10	CN Membrane Disc Filter - OM425-10	om425-10	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.10"}	Size/Dia (mm): 47; Micro Rating (µm): 0.10	100	2800.00	2800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM425-200	OM423	OM425-200	CN Membrane Disc Filter - OM425-200	om425-200	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "2.00"}	Size/Dia (mm): 47; Micro Rating (µm): 2.00	100	1400.00	1400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM425-300	OM423	OM425-300	CN Membrane Disc Filter - OM425-300	om425-300	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "3.00"}	Size/Dia (mm): 47; Micro Rating (µm): 3.00	100	1400.00	1400.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM425-500	OM423	OM425-500	CN Membrane Disc Filter - OM425-500	om425-500	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "5.00"}	Size/Dia (mm): 47; Micro Rating (µm): 5.00	100	1450.00	1450.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM425-800	OM423	OM425-800	CN Membrane Disc Filter - OM425-800	om425-800	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "8.00"}	Size/Dia (mm): 47; Micro Rating (µm): 8.00	100	2900.00	2900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM426-20	OM423	OM426-20	CN Membrane Disc Filter - OM426-20	om426-20	{"Size/Dia (mm)": "90", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 90; Micro Rating (µm): 0.20	25	2300.00	2300.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM426-45	OM423	OM426-45	CN Membrane Disc Filter - OM426-45	om426-45	{"Size/Dia (mm)": "90", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 90; Micro Rating (µm): 0.45	25	2300.00	2300.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM426-80	OM423	OM426-80	CN Membrane Disc Filter - OM426-80	om426-80	{"Size/Dia (mm)": "90", "Micro Rating (µm)": "0.80"}	Size/Dia (mm): 90; Micro Rating (µm): 0.80	25	2300.00	2300.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter.webp"]	2026-10-26 05:16:52.496	2026-10-26 05:16:52.496
OM427-20	OM427	OM427-20	CN Membrane Disc Filter, Sterile - OM427-20	om427-20	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20	100	1600.00	1600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Sterile.webp"]	2026-10-26 05:16:53.216	2026-10-26 05:16:53.216
OM427-45	OM427	OM427-45	CN Membrane Disc Filter, Sterile - OM427-45	om427-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	1600.00	1600.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Sterile.webp"]	2026-10-26 05:16:53.216	2026-10-26 05:16:53.216
OM427-65	OM427	OM427-65	CN Membrane Disc Filter, Sterile - OM427-65	om427-65	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.65"}	Size/Dia (mm): 47; Micro Rating (µm): 0.65	100	2500.00	2500.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Sterile.webp"]	2026-10-26 05:16:53.216	2026-10-26 05:16:53.216
OM427-80	OM427	OM427-80	CN Membrane Disc Filter, Sterile - OM427-80	om427-80	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.80"}	Size/Dia (mm): 47; Micro Rating (µm): 0.80	100	1900.00	1900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Sterile.webp"]	2026-10-26 05:16:53.216	2026-10-26 05:16:53.216
OM427-120	OM427	OM427-120	CN Membrane Disc Filter, Sterile - OM427-120	om427-120	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "1.20"}	Size/Dia (mm): 47; Micro Rating (µm): 1.20	100	2700.00	2700.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Sterile.webp"]	2026-10-26 05:16:53.216	2026-10-26 05:16:53.216
OM427-200	OM427	OM427-200	CN Membrane Disc Filter, Sterile - OM427-200	om427-200	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "2.00"}	Size/Dia (mm): 47; Micro Rating (µm): 2.00	100	2700.00	2700.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Sterile.webp"]	2026-10-26 05:16:53.216	2026-10-26 05:16:53.216
OM427-300	OM427	OM427-300	CN Membrane Disc Filter, Sterile - OM427-300	om427-300	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "3.00"}	Size/Dia (mm): 47; Micro Rating (µm): 3.00	100	2800.00	2800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Sterile.webp"]	2026-10-26 05:16:53.216	2026-10-26 05:16:53.216
OM427-500	OM427	OM427-500	CN Membrane Disc Filter, Sterile - OM427-500	om427-500	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "5.00"}	Size/Dia (mm): 47; Micro Rating (µm): 5.00	100	2900.00	2900.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Sterile.webp"]	2026-10-26 05:16:53.216	2026-10-26 05:16:53.216
OM427-800	OM427	OM427-800	CN Membrane Disc Filter, Sterile - OM427-800	om427-800	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "8.00"}	Size/Dia (mm): 47; Micro Rating (µm): 8.00	100	4100.00	4100.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Sterile.webp"]	2026-10-26 05:16:53.216	2026-10-26 05:16:53.216
OM428-20	OM428	OM428-20	CN Membrane Disc Filter Gridded - OM428-20	om428-20	{"Type": "Sterile", "Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20; Type: Sterile	100	2000.00	2000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Gridded.webp"]	2026-10-26 05:16:53.938	2026-10-26 05:16:53.938
OM428-45	OM428	OM428-45	CN Membrane Disc Filter Gridded - OM428-45	om428-45	{"Type": "Sterile", "Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45; Type: Sterile	100	2000.00	2000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Gridded.webp"]	2026-10-26 05:16:53.938	2026-10-26 05:16:53.938
OM428-20-NS	OM428	OM428-20-NS	CN Membrane Disc Filter Gridded - OM428-20-NS	om428-20-ns	{"Type": "Non-Sterile", "Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20; Type: Non-Sterile	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Gridded.webp"]	2026-10-26 05:16:53.938	2026-10-26 05:16:53.938
OM428-45-NS	OM428	OM428-45-NS	CN Membrane Disc Filter Gridded - OM428-45-NS	om428-45-ns	{"Type": "Non-Sterile", "Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45; Type: Non-Sterile	100	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Gridded.webp"]	2026-10-26 05:16:53.938	2026-10-26 05:16:53.938
OM429-45	OM429	OM429-45	CN Membrane Disc Filter, Plain, Hydrophobic Edge, Sterile - OM429-45	om429-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	2800.00	2800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Plain-Hydrophobic-Edge-Sterile.webp"]	2026-10-26 05:16:54.636	2026-10-26 05:16:54.636
OM430-45	OM430	OM430-45	CN Membrane Disc Filter, Gridded, Hydrophobic Edge, Sterile - OM430-45	om430-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	3000.00	3000.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Gridded-Hydrophobic-Edge-Sterile.webp"]	2026-10-26 05:16:55.274	2026-10-26 05:16:55.274
OM431-45	OM431	OM431-45	CN Membrane Disc Filter, Gridded, Hydrophobic Edge, Sterile with Absorbent Pad - OM431-45	om431-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	3100.00	3100.00	pack	t	["https://omsonslabs.com/wp-content/uploads/CN-Membrane-Disc-Filter-Gridded-Hydrophobic-Edge-Sterile-with-Absorbent-Pad.webp"]	2026-10-26 05:16:55.918	2026-10-26 05:16:55.918
OM432-20	OM432	OM432-20	PVDF Membrane Disc Filter Gridded, Sterile - OM432-20	om432-20	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.20"}	Size/Dia (mm): 47; Micro Rating (µm): 0.20	100	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Membrane-Disc-Filter-Gridded-Sterile.webp"]	2026-10-26 05:16:56.54	2026-10-26 05:16:56.54
OM432-45	OM432	OM432-45	PVDF Membrane Disc Filter Gridded, Sterile - OM432-45	om432-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	3800.00	3800.00	pack	t	["https://omsonslabs.com/wp-content/uploads/PVDF-Membrane-Disc-Filter-Gridded-Sterile.webp"]	2026-10-26 05:16:56.54	2026-10-26 05:16:56.54
OM433-45	OM433	OM433-45	Absorbent Pads (Nutrient Pads) - OM433-45	om433-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	2050.00	2050.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Absorbent-Pads-Nutrient-Pads.webp"]	2026-10-26 05:16:57.317	2026-10-26 05:16:57.317
OM434-45	OM434	OM434-45	Absorbent Pads (Nutrient Pads) Sterile - OM434-45	om434-45	{"Size/Dia (mm)": "47", "Micro Rating (µm)": "0.45"}	Size/Dia (mm): 47; Micro Rating (µm): 0.45	100	2550.00	2550.00	pack	t	["https://omsonslabs.com/wp-content/uploads/Absorbent-Pads-Nutrient-Pads-Sterile.webp"]	2026-10-26 05:16:57.913	2026-10-26 05:16:57.913
189/1	189	189/1	Filter Holders, Stainless Steel - 189/1	189-1	{"Description": "Vacuum Filter Holder 47mm Complete S.S."}	Description: Vacuum Filter Holder 47mm Complete S.S.	1	10983.00	10983.00	piece	t	["https://omsonslabs.com/wp-content/uploads/vacuum-filter-holders-47mm-stainless-steel.webp"]	2026-10-26 05:16:58.516	2026-10-26 05:16:58.516
189/2	189	189/2	Filter Holders, Stainless Steel - 189/2	189-2	{"Description": "3 Branch Sterility Test, 47 mm, Stainless Steel"}	Description: 3 Branch Sterility Test, 47 mm, Stainless Steel	1	65888.00	65888.00	piece	t	["https://omsonslabs.com/wp-content/uploads/vacuum-filter-holders-47mm-stainless-steel.webp"]	2026-10-26 05:16:58.516	2026-10-26 05:16:58.516
189A/1	189A	189A/1	Filter Funnel Manifolds - 189A/1	189a-1	{"Manifolds": "3 Stopcocks"}	Manifolds: 3 Stopcocks	1	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/Filter-Funnel-Manifolds.webp"]	2026-10-26 05:16:59.233	2026-10-26 05:16:59.233
189A/2	189A	189A/2	Filter Funnel Manifolds - 189A/2	189a-2	{"Manifolds": "6 Stopcocks"}	Manifolds: 6 Stopcocks	1	\N	on request	pack	t	["https://omsonslabs.com/wp-content/uploads/Filter-Funnel-Manifolds.webp"]	2026-10-26 05:16:59.233	2026-10-26 05:16:59.233
OM501-45	OM501	OM501-45	Micro Filter Funnel - OM501-45	om501-45	{"Variant": "ETO Sterile", "Cap. (mL)": "100", "Description": "Nylon Membrane, Plain"}	Variant: ETO Sterile; Description: Nylon Membrane, Plain; Cap. (mL): 100	100	7400.00	7400.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM502-45	OM501	OM502-45	Micro Filter Funnel - OM502-45	om502-45	{"Variant": "ETO Sterile", "Cap. (mL)": "100", "Description": "PVDF Membrane, Plain"}	Variant: ETO Sterile; Description: PVDF Membrane, Plain; Cap. (mL): 100	100	11800.00	11800.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM503-45	OM501	OM503-45	Micro Filter Funnel - OM503-45	om503-45	{"Variant": "ETO Sterile", "Cap. (mL)": "100", "Description": "PVDF Membrane, Grid"}	Variant: ETO Sterile; Description: PVDF Membrane, Grid; Cap. (mL): 100	100	14600.00	14600.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM504-45	OM501	OM504-45	Micro Filter Funnel - OM504-45	om504-45	{"Variant": "ETO Sterile", "Cap. (mL)": "100", "Description": "PVDF Membrane, with Absorbent Pad"}	Variant: ETO Sterile; Description: PVDF Membrane, with Absorbent Pad; Cap. (mL): 100	100	13000.00	13000.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM505-45	OM501	OM505-45	Micro Filter Funnel - OM505-45	om505-45	{"Variant": "ETO Sterile", "Cap. (mL)": "100", "Description": "CN Membrane, Plain"}	Variant: ETO Sterile; Description: CN Membrane, Plain; Cap. (mL): 100	100	9400.00	9400.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM506-45	OM501	OM506-45	Micro Filter Funnel - OM506-45	om506-45	{"Variant": "ETO Sterile", "Cap. (mL)": "100", "Description": "CN Membrane, Grid"}	Variant: ETO Sterile; Description: CN Membrane, Grid; Cap. (mL): 100	100	8400.00	8400.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM507-45	OM501	OM507-45	Micro Filter Funnel - OM507-45	om507-45	{"Variant": "ETO Sterile", "Cap. (mL)": "100", "Description": "CN Membrane, Plain with Absorbent Pad"}	Variant: ETO Sterile; Description: CN Membrane, Plain with Absorbent Pad; Cap. (mL): 100	100	9400.00	9400.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM508-45	OM501	OM508-45	Micro Filter Funnel - OM508-45	om508-45	{"Variant": "ETO Sterile", "Cap. (mL)": "100", "Description": "CN Membrane, Grid with Absorbent Pad"}	Variant: ETO Sterile; Description: CN Membrane, Grid with Absorbent Pad; Cap. (mL): 100	100	10400.00	10400.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM521-45	OM501	OM521-45	Micro Filter Funnel - OM521-45	om521-45	{"Variant": "Gamma Sterile", "Cap. (mL)": "100", "Description": "Nylon Membrane, Plain"}	Variant: Gamma Sterile; Description: Nylon Membrane, Plain; Cap. (mL): 100	100	8140.00	8140.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM522-45	OM501	OM522-45	Micro Filter Funnel - OM522-45	om522-45	{"Variant": "Gamma Sterile", "Cap. (mL)": "100", "Description": "PVDF Membrane, Plain"}	Variant: Gamma Sterile; Description: PVDF Membrane, Plain; Cap. (mL): 100	100	12980.00	12980.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM523-45	OM501	OM523-45	Micro Filter Funnel - OM523-45	om523-45	{"Variant": "Gamma Sterile", "Cap. (mL)": "100", "Description": "PVDF Membrane, Grid"}	Variant: Gamma Sterile; Description: PVDF Membrane, Grid; Cap. (mL): 100	100	16060.00	16060.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM524-45	OM501	OM524-45	Micro Filter Funnel - OM524-45	om524-45	{"Variant": "Gamma Sterile", "Cap. (mL)": "100", "Description": "PVDF Membrane, with Absorbent Pad"}	Variant: Gamma Sterile; Description: PVDF Membrane, with Absorbent Pad; Cap. (mL): 100	100	14300.00	14300.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM525-45	OM501	OM525-45	Micro Filter Funnel - OM525-45	om525-45	{"Variant": "Gamma Sterile", "Cap. (mL)": "100", "Description": "CN Membrane, Plain"}	Variant: Gamma Sterile; Description: CN Membrane, Plain; Cap. (mL): 100	100	10340.00	10340.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM526-45	OM501	OM526-45	Micro Filter Funnel - OM526-45	om526-45	{"Variant": "Gamma Sterile", "Cap. (mL)": "100", "Description": "CN Membrane, Grid"}	Variant: Gamma Sterile; Description: CN Membrane, Grid; Cap. (mL): 100	100	9240.00	9240.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM527-45	OM501	OM527-45	Micro Filter Funnel - OM527-45	om527-45	{"Variant": "Gamma Sterile", "Cap. (mL)": "100", "Description": "CN Membrane, Plain with Absorbent Pad"}	Variant: Gamma Sterile; Description: CN Membrane, Plain with Absorbent Pad; Cap. (mL): 100	100	10340.00	10340.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM528-45	OM501	OM528-45	Micro Filter Funnel - OM528-45	om528-45	{"Variant": "Gamma Sterile", "Cap. (mL)": "100", "Description": "CN Membrane, Grid with Absorbent Pad"}	Variant: Gamma Sterile; Description: CN Membrane, Grid with Absorbent Pad; Cap. (mL): 100	100	11440.00	11440.00	pack	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:16:59.952	2026-10-26 05:16:59.952
OM551-02-02	OM551	OM551-02-02	PuriCap NY-PS Capsule Filter - OM551-02-02	om551-02-02	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "900"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 900	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-05-02	OM551	OM551-05-02	PuriCap NY-PS Capsule Filter - OM551-05-02	om551-05-02	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1800"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1800	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-08-02	OM551	OM551-08-02	PuriCap NY-PS Capsule Filter - OM551-08-02	om551-08-02	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2700"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2700	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-02-045	OM551	OM551-02-045	PuriCap NY-PS Capsule Filter - OM551-02-045	om551-02-045	{"Size (inch)": "2", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "900"}	Size (inch): 2; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 900	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-05-045	OM551	OM551-05-045	PuriCap NY-PS Capsule Filter - OM551-05-045	om551-05-045	{"Size (inch)": "5", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1800"}	Size (inch): 5; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1800	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-08-045	OM551	OM551-08-045	PuriCap NY-PS Capsule Filter - OM551-08-045	om551-08-045	{"Size (inch)": "8", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2700"}	Size (inch): 8; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2700	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-02-02-08	OM551	OM551-02-02-08	PuriCap NY-PS Capsule Filter - OM551-02-02-08	om551-02-02-08	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.8", "Effective Filtration Area (cm²)": "700"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.8; Effective Filtration Area (cm²): 700	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-02-02-045	OM551	OM551-02-02-045	PuriCap NY-PS Capsule Filter - OM551-02-02-045	om551-02-02-045	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "700"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 700	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-05-02-08	OM551	OM551-05-02-08	PuriCap NY-PS Capsule Filter - OM551-05-02-08	om551-05-02-08	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.8", "Effective Filtration Area (cm²)": "1400"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.8; Effective Filtration Area (cm²): 1400	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-05-02-045	OM551	OM551-05-02-045	PuriCap NY-PS Capsule Filter - OM551-05-02-045	om551-05-02-045	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "1400"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 1400	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-08-02-08	OM551	OM551-08-02-08	PuriCap NY-PS Capsule Filter - OM551-08-02-08	om551-08-02-08	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.8", "Effective Filtration Area (cm²)": "2100"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.8; Effective Filtration Area (cm²): 2100	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM573-01-08	OM573	OM573-01-08	PuriSure™ PES-PS Cartridge Filter - OM573-01-08	om573-01-08	{"Pore Size (µm)": "0.10", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.10; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM551-08-02-045	OM551	OM551-08-02-045	PuriCap NY-PS Capsule Filter - OM551-08-02-045	om551-08-02-045	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "2100"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 2100	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-02-045-08	OM551	OM551-02-045-08	PuriCap NY-PS Capsule Filter - OM551-02-045-08	om551-02-045-08	{"Size (inch)": "2", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.8", "Effective Filtration Area (cm²)": "700"}	Size (inch): 2; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.8; Effective Filtration Area (cm²): 700	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-05-045-08	OM551	OM551-05-045-08	PuriCap NY-PS Capsule Filter - OM551-05-045-08	om551-05-045-08	{"Size (inch)": "5", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.8", "Effective Filtration Area (cm²)": "1400"}	Size (inch): 5; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.8; Effective Filtration Area (cm²): 1400	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM551-08-045-08	OM551	OM551-08-045-08	PuriCap NY-PS Capsule Filter - OM551-08-045-08	om551-08-045-08	{"Size (inch)": "8", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.8", "Effective Filtration Area (cm²)": "2100"}	Size (inch): 8; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.8; Effective Filtration Area (cm²): 2100	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:00.688	2026-10-26 05:17:00.688
OM552-02-02	OM552	OM552-02-02	PuriCap™ PES-PP Capsule Filter - OM552-02-02	om552-02-02	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-05-02	OM552	OM552-05-02	PuriCap™ PES-PP Capsule Filter - OM552-05-02	om552-05-02	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-08-02	OM552	OM552-08-02	PuriCap™ PES-PP Capsule Filter - OM552-08-02	om552-08-02	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-02-045	OM552	OM552-02-045	PuriCap™ PES-PP Capsule Filter - OM552-02-045	om552-02-045	{"Size (inch)": "2", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-05-045	OM552	OM552-05-045	PuriCap™ PES-PP Capsule Filter - OM552-05-045	om552-05-045	{"Size (inch)": "5", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-08-045	OM552	OM552-08-045	PuriCap™ PES-PP Capsule Filter - OM552-08-045	om552-08-045	{"Size (inch)": "8", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-02-02-08	OM552	OM552-02-02-08	PuriCap™ PES-PP Capsule Filter - OM552-02-02-08	om552-02-02-08	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-02-02-045	OM552	OM552-02-02-045	PuriCap™ PES-PP Capsule Filter - OM552-02-02-045	om552-02-02-045	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-05-02-08	OM552	OM552-05-02-08	PuriCap™ PES-PP Capsule Filter - OM552-05-02-08	om552-05-02-08	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-05-02-045	OM552	OM552-05-02-045	PuriCap™ PES-PP Capsule Filter - OM552-05-02-045	om552-05-02-045	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM573-02-045	OM573	OM573-02-045	PuriSure™ PES-PS Cartridge Filter - OM573-02-045	om573-02-045	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "0.45"}	Pore Size (µm): 0.20; Pre Filter (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM552-08-02-08	OM552	OM552-08-02-08	PuriCap™ PES-PP Capsule Filter - OM552-08-02-08	om552-08-02-08	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-08-02-045	OM552	OM552-08-02-045	PuriCap™ PES-PP Capsule Filter - OM552-08-02-045	om552-08-02-045	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-02-045-08	OM552	OM552-02-045-08	PuriCap™ PES-PP Capsule Filter - OM552-02-045-08	om552-02-045-08	{"Size (inch)": "2", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-05-045-08	OM552	OM552-05-045-08	PuriCap™ PES-PP Capsule Filter - OM552-05-045-08	om552-05-045-08	{"Size (inch)": "5", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM552-08-045-08	OM552	OM552-08-045-08	PuriCap™ PES-PP Capsule Filter - OM552-08-045-08	om552-08-045-08	{"Size (inch)": "8", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:01.392	2026-10-26 05:17:01.392
OM553-02-01	OM553	OM553-02-01	PuriCap™ PES-PS Capsule Filter - OM553-02-01	om553-02-01	{"Pore Size (µm)": "0.10", "Compatible Size (inch)": "2", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Compatible Size (inch): 2; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-05-01	OM553	OM553-05-01	PuriCap™ PES-PS Capsule Filter - OM553-05-01	om553-05-01	{"Pore Size (µm)": "0.10", "Compatible Size (inch)": "5", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Compatible Size (inch): 5; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-08-01	OM553	OM553-08-01	PuriCap™ PES-PS Capsule Filter - OM553-08-01	om553-08-01	{"Pore Size (µm)": "0.10", "Compatible Size (inch)": "8", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Compatible Size (inch): 8; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-02-02	OM553	OM553-02-02	PuriCap™ PES-PS Capsule Filter - OM553-02-02	om553-02-02	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "2", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Compatible Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-05-02	OM553	OM553-05-02	PuriCap™ PES-PS Capsule Filter - OM553-05-02	om553-05-02	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "5", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Compatible Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-08-02	OM553	OM553-08-02	PuriCap™ PES-PS Capsule Filter - OM553-08-02	om553-08-02	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "8", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Compatible Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-02-045	OM553	OM553-02-045	PuriCap™ PES-PS Capsule Filter - OM553-02-045	om553-02-045	{"Pore Size (µm)": "0.45", "Compatible Size (inch)": "2", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Compatible Size (inch): 2; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-05-045	OM553	OM553-05-045	PuriCap™ PES-PS Capsule Filter - OM553-05-045	om553-05-045	{"Pore Size (µm)": "0.45", "Compatible Size (inch)": "5", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Compatible Size (inch): 5; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-08-045	OM553	OM553-08-045	PuriCap™ PES-PS Capsule Filter - OM553-08-045	om553-08-045	{"Pore Size (µm)": "0.45", "Compatible Size (inch)": "8", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Compatible Size (inch): 8; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-02-01-02	OM553	OM553-02-01-02	PuriCap™ PES-PS Capsule Filter - OM553-02-01-02	om553-02-01-02	{"Pore Size (µm)": "0.10", "Compatible Size (inch)": "2", "Pre-filter Pore Size (µm)": "0.20", "Effective Filtration Area (cm²)": "500"}	Compatible Size (inch): 2; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.20; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-02-01-045	OM553	OM553-02-01-045	PuriCap™ PES-PS Capsule Filter - OM553-02-01-045	om553-02-01-045	{"Pore Size (µm)": "0.10", "Compatible Size (inch)": "2", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "500"}	Compatible Size (inch): 2; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-05-01-02	OM553	OM553-05-01-02	PuriCap™ PES-PS Capsule Filter - OM553-05-01-02	om553-05-01-02	{"Pore Size (µm)": "0.10", "Compatible Size (inch)": "5", "Pre-filter Pore Size (µm)": "0.20", "Effective Filtration Area (cm²)": "1000"}	Compatible Size (inch): 5; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.20; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-05-01-045	OM553	OM553-05-01-045	PuriCap™ PES-PS Capsule Filter - OM553-05-01-045	om553-05-01-045	{"Pore Size (µm)": "0.10", "Compatible Size (inch)": "5", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "1000"}	Compatible Size (inch): 5; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-08-01-02	OM553	OM553-08-01-02	PuriCap™ PES-PS Capsule Filter - OM553-08-01-02	om553-08-01-02	{"Pore Size (µm)": "0.10", "Compatible Size (inch)": "8", "Pre-filter Pore Size (µm)": "0.20", "Effective Filtration Area (cm²)": "2000"}	Compatible Size (inch): 8; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.20; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-08-01-045	OM553	OM553-08-01-045	PuriCap™ PES-PS Capsule Filter - OM553-08-01-045	om553-08-01-045	{"Pore Size (µm)": "0.10", "Compatible Size (inch)": "8", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "2000"}	Compatible Size (inch): 8; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-02-02-08	OM553	OM553-02-02-08	PuriCap™ PES-PS Capsule Filter - OM553-02-02-08	om553-02-02-08	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "2", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "500"}	Compatible Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-02-02-045	OM553	OM553-02-02-045	PuriCap™ PES-PS Capsule Filter - OM553-02-02-045	om553-02-02-045	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "2", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "500"}	Compatible Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-02-02-065	OM553	OM553-02-02-065	PuriCap™ PES-PS Capsule Filter - OM553-02-02-065	om553-02-02-065	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "2", "Pre-filter Pore Size (µm)": "0.65", "Effective Filtration Area (cm²)": "500"}	Compatible Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.65; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-05-02-08	OM553	OM553-05-02-08	PuriCap™ PES-PS Capsule Filter - OM553-05-02-08	om553-05-02-08	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "5", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "1000"}	Compatible Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-05-02-045	OM553	OM553-05-02-045	PuriCap™ PES-PS Capsule Filter - OM553-05-02-045	om553-05-02-045	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "5", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "1000"}	Compatible Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-05-02-065	OM553	OM553-05-02-065	PuriCap™ PES-PS Capsule Filter - OM553-05-02-065	om553-05-02-065	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "5", "Pre-filter Pore Size (µm)": "0.65", "Effective Filtration Area (cm²)": "1000"}	Compatible Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.65; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-08-02-08	OM553	OM553-08-02-08	PuriCap™ PES-PS Capsule Filter - OM553-08-02-08	om553-08-02-08	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "8", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "2000"}	Compatible Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-08-02-045	OM553	OM553-08-02-045	PuriCap™ PES-PS Capsule Filter - OM553-08-02-045	om553-08-02-045	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "8", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "2000"}	Compatible Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-08-02-065	OM553	OM553-08-02-065	PuriCap™ PES-PS Capsule Filter - OM553-08-02-065	om553-08-02-065	{"Pore Size (µm)": "0.20", "Compatible Size (inch)": "8", "Pre-filter Pore Size (µm)": "0.65", "Effective Filtration Area (cm²)": "2000"}	Compatible Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.65; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-02-045-08	OM553	OM553-02-045-08	PuriCap™ PES-PS Capsule Filter - OM553-02-045-08	om553-02-045-08	{"Pore Size (µm)": "0.45", "Compatible Size (inch)": "2", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "500"}	Compatible Size (inch): 2; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-02-045-065	OM553	OM553-02-045-065	PuriCap™ PES-PS Capsule Filter - OM553-02-045-065	om553-02-045-065	{"Pore Size (µm)": "0.45", "Compatible Size (inch)": "2", "Pre-filter Pore Size (µm)": "0.65", "Effective Filtration Area (cm²)": "500"}	Compatible Size (inch): 2; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.65; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-05-045-08	OM553	OM553-05-045-08	PuriCap™ PES-PS Capsule Filter - OM553-05-045-08	om553-05-045-08	{"Pore Size (µm)": "0.45", "Compatible Size (inch)": "5", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "1000"}	Compatible Size (inch): 5; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-05-045-065	OM553	OM553-05-045-065	PuriCap™ PES-PS Capsule Filter - OM553-05-045-065	om553-05-045-065	{"Pore Size (µm)": "0.45", "Compatible Size (inch)": "5", "Pre-filter Pore Size (µm)": "0.65", "Effective Filtration Area (cm²)": "1000"}	Compatible Size (inch): 5; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.65; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-08-045-08	OM553	OM553-08-045-08	PuriCap™ PES-PS Capsule Filter - OM553-08-045-08	om553-08-045-08	{"Pore Size (µm)": "0.45", "Compatible Size (inch)": "8", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "2000"}	Compatible Size (inch): 8; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM553-08-045-065	OM553	OM553-08-045-065	PuriCap™ PES-PS Capsule Filter - OM553-08-045-065	om553-08-045-065	{"Pore Size (µm)": "0.45", "Compatible Size (inch)": "8", "Pre-filter Pore Size (µm)": "0.65", "Effective Filtration Area (cm²)": "2000"}	Compatible Size (inch): 8; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.65; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.098	2026-10-26 05:17:02.098
OM556-02-02	OM556	OM556-02-02	PuriCap™ PVDF-PS Capsule Filter, Hydrophobic - OM556-02-02	om556-02-02	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	piece	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.839	2026-10-26 05:17:02.839
OM556-05-02	OM556	OM556-05-02	PuriCap™ PVDF-PS Capsule Filter, Hydrophobic - OM556-05-02	om556-05-02	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	piece	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.839	2026-10-26 05:17:02.839
OM556-08-02	OM556	OM556-08-02	PuriCap™ PVDF-PS Capsule Filter, Hydrophobic - OM556-08-02	om556-08-02	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	piece	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:02.839	2026-10-26 05:17:02.839
OM557-02-01	OM557	OM557-02-01	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-02-01	om557-02-01	{"Size (inch)": "2", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-05-01	OM557	OM557-05-01	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-05-01	om557-05-01	{"Size (inch)": "5", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-08-01	OM557	OM557-08-01	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-08-01	om557-08-01	{"Size (inch)": "8", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-02-02	OM557	OM557-02-02	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-02-02	om557-02-02	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-05-02	OM557	OM557-05-02	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-05-02	om557-05-02	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-08-02	OM557	OM557-08-02	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-08-02	om557-08-02	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-02-045	OM557	OM557-02-045	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-02-045	om557-02-045	{"Size (inch)": "2", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-05-045	OM557	OM557-05-045	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-05-045	om557-05-045	{"Size (inch)": "5", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-08-045	OM557	OM557-08-045	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-08-045	om557-08-045	{"Size (inch)": "8", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-02-01-02	OM557	OM557-02-01-02	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-02-01-02	om557-02-01-02	{"Size (inch)": "2", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "0.20", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.20; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-02-01-045	OM557	OM557-02-01-045	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-02-01-045	om557-02-01-045	{"Size (inch)": "2", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-05-01-02	OM557	OM557-05-01-02	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-05-01-02	om557-05-01-02	{"Size (inch)": "5", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "0.20", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.20; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-05-01-045	OM557	OM557-05-01-045	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-05-01-045	om557-05-01-045	{"Size (inch)": "5", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-08-01-02	OM557	OM557-08-01-02	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-08-01-02	om557-08-01-02	{"Size (inch)": "8", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "0.20", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.20; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-08-01-045	OM557	OM557-08-01-045	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-08-01-045	om557-08-01-045	{"Size (inch)": "8", "Pore Size (µm)": "0.10", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.10; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-02-02-08	OM557	OM557-02-02-08	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-02-02-08	om557-02-02-08	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-02-02-045	OM557	OM557-02-02-045	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-02-02-045	om557-02-02-045	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-05-02-08	OM557	OM557-05-02-08	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-05-02-08	om557-05-02-08	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-05-02-045	OM557	OM557-05-02-045	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-05-02-045	om557-05-02-045	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-08-02-08	OM557	OM557-08-02-08	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-08-02-08	om557-08-02-08	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-08-02-045	OM557	OM557-08-02-045	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-08-02-045	om557-08-02-045	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "0.45", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): 0.45; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-02-045-08	OM557	OM557-02-045-08	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-02-045-08	om557-02-045-08	{"Size (inch)": "2", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-05-045-08	OM557	OM557-05-045-08	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-05-045-08	om557-05-045-08	{"Size (inch)": "5", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM557-08-045-08	OM557	OM557-08-045-08	PuriCap™ PVDF-PS Capsule Filter, Hydrophilic - OM557-08-045-08	om557-08-045-08	{"Size (inch)": "8", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "0.80", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): 0.80; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:03.653	2026-10-26 05:17:03.653
OM561-02-02	OM561	OM561-02-02	PuriCap™ PTFE-PP Capsule Filter, Hydrophobic - OM561-02-02	om561-02-02	{"Size (inch)": "2", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:04.373	2026-10-26 05:17:04.373
OM561-05-02	OM561	OM561-05-02	PuriCap™ PTFE-PP Capsule Filter, Hydrophobic - OM561-05-02	om561-05-02	{"Size (inch)": "5", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:04.373	2026-10-26 05:17:04.373
OM561-08-02	OM561	OM561-08-02	PuriCap™ PTFE-PP Capsule Filter, Hydrophobic - OM561-08-02	om561-08-02	{"Size (inch)": "8", "Pore Size (µm)": "0.20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:04.373	2026-10-26 05:17:04.373
OM561-02-045	OM561	OM561-02-045	PuriCap™ PTFE-PP Capsule Filter, Hydrophobic - OM561-02-045	om561-02-045	{"Size (inch)": "2", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:04.373	2026-10-26 05:17:04.373
OM561-05-045	OM561	OM561-05-045	PuriCap™ PTFE-PP Capsule Filter, Hydrophobic - OM561-05-045	om561-05-045	{"Size (inch)": "5", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1000"}	Size (inch): 5; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:04.373	2026-10-26 05:17:04.373
OM561-08-045	OM561	OM561-08-045	PuriCap™ PTFE-PP Capsule Filter, Hydrophobic - OM561-08-045	om561-08-045	{"Size (inch)": "8", "Pore Size (µm)": "0.45", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "2000"}	Size (inch): 8; Pore Size (µm): 0.45; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 2000	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:04.373	2026-10-26 05:17:04.373
OM562-02-05	OM562	OM562-02-05	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-02-05	om562-02-05	{"Size (inch)": "2", "Pore Size (µm)": "0.5", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 0.5; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-05-05	OM562	OM562-05-05	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-05-05	om562-05-05	{"Size (inch)": "5", "Pore Size (µm)": "0.5", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "800"}	Size (inch): 5; Pore Size (µm): 0.5; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 800	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-08-05	OM562	OM562-08-05	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-08-05	om562-08-05	{"Size (inch)": "8", "Pore Size (µm)": "0.5", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1600"}	Size (inch): 8; Pore Size (µm): 0.5; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1600	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-02-10	OM562	OM562-02-10	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-02-10	om562-02-10	{"Size (inch)": "2", "Pore Size (µm)": "1.0", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 1.0; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-05-10	OM562	OM562-05-10	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-05-10	om562-05-10	{"Size (inch)": "5", "Pore Size (µm)": "1.0", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "800"}	Size (inch): 5; Pore Size (µm): 1.0; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 800	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-08-10	OM562	OM562-08-10	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-08-10	om562-08-10	{"Size (inch)": "8", "Pore Size (µm)": "1.0", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1600"}	Size (inch): 8; Pore Size (µm): 1.0; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1600	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-02-25	OM562	OM562-02-25	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-02-25	om562-02-25	{"Size (inch)": "2", "Pore Size (µm)": "2.5", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 2.5; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-05-25	OM562	OM562-05-25	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-05-25	om562-05-25	{"Size (inch)": "5", "Pore Size (µm)": "2.5", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "800"}	Size (inch): 5; Pore Size (µm): 2.5; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 800	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-08-25	OM562	OM562-08-25	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-08-25	om562-08-25	{"Size (inch)": "8", "Pore Size (µm)": "2.5", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1600"}	Size (inch): 8; Pore Size (µm): 2.5; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1600	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-02-50	OM562	OM562-02-50	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-02-50	om562-02-50	{"Size (inch)": "2", "Pore Size (µm)": "5.0", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 5.0; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-05-50	OM562	OM562-05-50	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-05-50	om562-05-50	{"Size (inch)": "5", "Pore Size (µm)": "5.0", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "800"}	Size (inch): 5; Pore Size (µm): 5.0; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 800	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-08-50	OM562	OM562-08-50	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-08-50	om562-08-50	{"Size (inch)": "8", "Pore Size (µm)": "5.0", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1600"}	Size (inch): 8; Pore Size (µm): 5.0; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1600	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-02-100	OM562	OM562-02-100	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-02-100	om562-02-100	{"Size (inch)": "2", "Pore Size (µm)": "10", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 10; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-05-100	OM562	OM562-05-100	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-05-100	om562-05-100	{"Size (inch)": "5", "Pore Size (µm)": "10", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "800"}	Size (inch): 5; Pore Size (µm): 10; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 800	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-08-100	OM562	OM562-08-100	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-08-100	om562-08-100	{"Size (inch)": "8", "Pore Size (µm)": "10", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1600"}	Size (inch): 8; Pore Size (µm): 10; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1600	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-02-200	OM562	OM562-02-200	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-02-200	om562-02-200	{"Size (inch)": "2", "Pore Size (µm)": "20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "500"}	Size (inch): 2; Pore Size (µm): 20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 500	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-05-200	OM562	OM562-05-200	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-05-200	om562-05-200	{"Size (inch)": "5", "Pore Size (µm)": "20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "800"}	Size (inch): 5; Pore Size (µm): 20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 800	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM562-08-200	OM562	OM562-08-200	PuriCap™ PP Capsule Filter, Hydrophilic - OM562-08-200	om562-08-200	{"Size (inch)": "8", "Pore Size (µm)": "20", "Pre-filter Pore Size (µm)": "-", "Effective Filtration Area (cm²)": "1600"}	Size (inch): 8; Pore Size (µm): 20; Pre-filter Pore Size (µm): -; Effective Filtration Area (cm²): 1600	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.093	2026-10-26 05:17:05.093
OM571-02	OM571	OM571-02	PuriSure™ NY-PS Cartridge Filter - OM571-02	om571-02	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.20; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.839	2026-10-26 05:17:05.839
OM571-045	OM571	OM571-045	PuriSure™ NY-PS Cartridge Filter - OM571-045	om571-045	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.45; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.839	2026-10-26 05:17:05.839
OM571-02-08	OM571	OM571-02-08	PuriSure™ NY-PS Cartridge Filter - OM571-02-08	om571-02-08	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.20; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.839	2026-10-26 05:17:05.839
OM571-02-045	OM571	OM571-02-045	PuriSure™ NY-PS Cartridge Filter - OM571-02-045	om571-02-045	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "0.45"}	Pore Size (µm): 0.20; Pre Filter (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.839	2026-10-26 05:17:05.839
OM571-045-08	OM571	OM571-045-08	PuriSure™ NY-PS Cartridge Filter - OM571-045-08	om571-045-08	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.45; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:05.839	2026-10-26 05:17:05.839
OM572-01	OM572	OM572-01	PuriSure™ PES-PP Cartridge Filter - OM572-01	om572-01	{"Pore Size (µm)": "0.10", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.10; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:06.568	2026-10-26 05:17:06.568
OM572-02	OM572	OM572-02	PuriSure™ PES-PP Cartridge Filter - OM572-02	om572-02	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.20; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:06.568	2026-10-26 05:17:06.568
OM572-045	OM572	OM572-045	PuriSure™ PES-PP Cartridge Filter - OM572-045	om572-045	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.45; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:06.568	2026-10-26 05:17:06.568
OM572-01-02	OM572	OM572-01-02	PuriSure™ PES-PP Cartridge Filter - OM572-01-02	om572-01-02	{"Pore Size (µm)": "0.10", "Pre Filter (µm)": "0.2"}	Pore Size (µm): 0.10; Pre Filter (µm): 0.2	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:06.568	2026-10-26 05:17:06.568
OM572-01-045	OM572	OM572-01-045	PuriSure™ PES-PP Cartridge Filter - OM572-01-045	om572-01-045	{"Pore Size (µm)": "0.10", "Pre Filter (µm)": "0.45"}	Pore Size (µm): 0.10; Pre Filter (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:06.568	2026-10-26 05:17:06.568
OM572-01-08	OM572	OM572-01-08	PuriSure™ PES-PP Cartridge Filter - OM572-01-08	om572-01-08	{"Pore Size (µm)": "0.10", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.10; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:06.568	2026-10-26 05:17:06.568
OM572-02-08	OM572	OM572-02-08	PuriSure™ PES-PP Cartridge Filter - OM572-02-08	om572-02-08	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.20; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:06.568	2026-10-26 05:17:06.568
OM572-02-045	OM572	OM572-02-045	PuriSure™ PES-PP Cartridge Filter - OM572-02-045	om572-02-045	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "0.45"}	Pore Size (µm): 0.20; Pre Filter (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:06.568	2026-10-26 05:17:06.568
OM572-045-08	OM572	OM572-045-08	PuriSure™ PES-PP Cartridge Filter - OM572-045-08	om572-045-08	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.45; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:06.568	2026-10-26 05:17:06.568
OM573-01	OM573	OM573-01	PuriSure™ PES-PS Cartridge Filter - OM573-01	om573-01	{"Pore Size (µm)": "0.10", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.10; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM573-02	OM573	OM573-02	PuriSure™ PES-PS Cartridge Filter - OM573-02	om573-02	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.20; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM573-045	OM573	OM573-045	PuriSure™ PES-PS Cartridge Filter - OM573-045	om573-045	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.45; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM573-01-02	OM573	OM573-01-02	PuriSure™ PES-PS Cartridge Filter - OM573-01-02	om573-01-02	{"Pore Size (µm)": "0.10", "Pre Filter (µm)": "0.2"}	Pore Size (µm): 0.10; Pre Filter (µm): 0.2	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM573-01-045	OM573	OM573-01-045	PuriSure™ PES-PS Cartridge Filter - OM573-01-045	om573-01-045	{"Pore Size (µm)": "0.10", "Pre Filter (µm)": "0.45"}	Pore Size (µm): 0.10; Pre Filter (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM573-02-065	OM573	OM573-02-065	PuriSure™ PES-PS Cartridge Filter - OM573-02-065	om573-02-065	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "0.65"}	Pore Size (µm): 0.20; Pre Filter (µm): 0.65	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM573-02-08	OM573	OM573-02-08	PuriSure™ PES-PS Cartridge Filter - OM573-02-08	om573-02-08	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.20; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM573-045-65	OM573	OM573-045-65	PuriSure™ PES-PS Cartridge Filter - OM573-045-65	om573-045-65	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "0.65"}	Pore Size (µm): 0.45; Pre Filter (µm): 0.65	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM573-045-08	OM573	OM573-045-08	PuriSure™ PES-PS Cartridge Filter - OM573-045-08	om573-045-08	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.45; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.293	2026-10-26 05:17:07.293
OM574-02	OM574	OM574-02	PuriSure™ PVDF-PS Cartridge Filter, Hydrophobic - OM574-02	om574-02	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.20; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.995	2026-10-26 05:17:07.995
OM574-045	OM574	OM574-045	PuriSure™ PVDF-PS Cartridge Filter, Hydrophobic - OM574-045	om574-045	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.45; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.995	2026-10-26 05:17:07.995
OM574-020-045	OM574	OM574-020-045	PuriSure™ PVDF-PS Cartridge Filter, Hydrophobic - OM574-020-045	om574-020-045	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "0.45"}	Pore Size (µm): 0.20; Pre Filter (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.995	2026-10-26 05:17:07.995
OM574-045-08	OM574	OM574-045-08	PuriSure™ PVDF-PS Cartridge Filter, Hydrophobic - OM574-045-08	om574-045-08	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.45; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:07.995	2026-10-26 05:17:07.995
OM575-01	OM575	OM575-01	PuriSure™ PVDF-PS Cartridge Filter, Hydrophilic - OM575-01	om575-01	{"Pore Size (µm)": "0.1", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.1; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:08.698	2026-10-26 05:17:08.698
OM575-02	OM575	OM575-02	PuriSure™ PVDF-PS Cartridge Filter, Hydrophilic - OM575-02	om575-02	{"Pore Size (µm)": "0.2", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.2; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:08.698	2026-10-26 05:17:08.698
OM575-045	OM575	OM575-045	PuriSure™ PVDF-PS Cartridge Filter, Hydrophilic - OM575-045	om575-045	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.45; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:08.698	2026-10-26 05:17:08.698
OM575-01-02	OM575	OM575-01-02	PuriSure™ PVDF-PS Cartridge Filter, Hydrophilic - OM575-01-02	om575-01-02	{"Pore Size (µm)": "0.1", "Pre Filter (µm)": "0.2"}	Pore Size (µm): 0.1; Pre Filter (µm): 0.2	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:08.698	2026-10-26 05:17:08.698
OM575-01-045	OM575	OM575-01-045	PuriSure™ PVDF-PS Cartridge Filter, Hydrophilic - OM575-01-045	om575-01-045	{"Pore Size (µm)": "0.1", "Pre Filter (µm)": "0.45"}	Pore Size (µm): 0.1; Pre Filter (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:08.698	2026-10-26 05:17:08.698
OM575-02-045	OM575	OM575-02-045	PuriSure™ PVDF-PS Cartridge Filter, Hydrophilic - OM575-02-045	om575-02-045	{"Pore Size (µm)": "0.2", "Pre Filter (µm)": "0.45"}	Pore Size (µm): 0.2; Pre Filter (µm): 0.45	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:08.698	2026-10-26 05:17:08.698
OM575-02-08	OM575	OM575-02-08	PuriSure™ PVDF-PS Cartridge Filter, Hydrophilic - OM575-02-08	om575-02-08	{"Pore Size (µm)": "0.2", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.2; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:08.698	2026-10-26 05:17:08.698
OM575-05-08	OM575	OM575-05-08	PuriSure™ PVDF-PS Cartridge Filter, Hydrophilic - OM575-05-08	om575-05-08	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "0.8"}	Pore Size (µm): 0.45; Pre Filter (µm): 0.8	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:08.698	2026-10-26 05:17:08.698
OM576-02	OM576	OM576-02	PuriSure™ PTFE-PP Cartridge Filter, Hydrophobic - OM576-02	om576-02	{"Pore Size (µm)": "0.20", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.20; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:09.394	2026-10-26 05:17:09.394
OM576-045	OM576	OM576-045	PuriSure™ PTFE-PP Cartridge Filter, Hydrophobic - OM576-045	om576-045	{"Pore Size (µm)": "0.45", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.45; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:09.394	2026-10-26 05:17:09.394
OM577-05	OM577	OM577-05	PuriSure™ PP Cartridge Filter - OM577-05	om577-05	{"Pore Size (µm)": "0.5", "Pre Filter (µm)": "-"}	Pore Size (µm): 0.5; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.086	2026-10-26 05:17:10.086
OM577-10	OM577	OM577-10	PuriSure™ PP Cartridge Filter - OM577-10	om577-10	{"Pore Size (µm)": "1.0", "Pre Filter (µm)": "-"}	Pore Size (µm): 1.0; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.086	2026-10-26 05:17:10.086
OM577-25	OM577	OM577-25	PuriSure™ PP Cartridge Filter - OM577-25	om577-25	{"Pore Size (µm)": "2.5", "Pre Filter (µm)": "-"}	Pore Size (µm): 2.5; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.086	2026-10-26 05:17:10.086
OM577-50	OM577	OM577-50	PuriSure™ PP Cartridge Filter - OM577-50	om577-50	{"Pore Size (µm)": "5.0", "Pre Filter (µm)": "-"}	Pore Size (µm): 5.0; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.086	2026-10-26 05:17:10.086
OM577-100	OM577	OM577-100	PuriSure™ PP Cartridge Filter - OM577-100	om577-100	{"Pore Size (µm)": "10.0", "Pre Filter (µm)": "-"}	Pore Size (µm): 10.0; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.086	2026-10-26 05:17:10.086
OM577-200	OM577	OM577-200	PuriSure™ PP Cartridge Filter - OM577-200	om577-200	{"Pore Size (µm)": "20.0", "Pre Filter (µm)": "-"}	Pore Size (µm): 20.0; Pre Filter (µm): -	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.086	2026-10-26 05:17:10.086
OM581-1	OM581	OM581-1	Steriguard Canisters - OM581-1	om581-1	{"Uses": "Ampoules and Collapsible Bags", "Model": "SGC1", "Membrane": "CN", "Diameter (mm)": "47", "Pore Size (µm)": "0.45"}	Membrane: CN; Model: SGC1; Uses: Ampoules and Collapsible Bags; Pore Size (µm): 0.45; Diameter (mm): 47	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.787	2026-10-26 05:17:10.787
OM581-2	OM581	OM581-2	Steriguard Canisters - OM581-2	om581-2	{"Uses": "Soluble Powder in Vials", "Model": "SGC2", "Membrane": "CN", "Diameter (mm)": "47", "Pore Size (µm)": "0.45"}	Membrane: CN; Model: SGC2; Uses: Soluble Powder in Vials; Pore Size (µm): 0.45; Diameter (mm): 47	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.787	2026-10-26 05:17:10.787
OM581-3	OM581	OM581-3	Steriguard Canisters - OM581-3	om581-3	{"Uses": "Liquid in Small Vials", "Model": "SGC3", "Membrane": "CN", "Diameter (mm)": "47", "Pore Size (µm)": "0.45"}	Membrane: CN; Model: SGC3; Uses: Liquid in Small Vials; Pore Size (µm): 0.45; Diameter (mm): 47	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.787	2026-10-26 05:17:10.787
OM582-1	OM581	OM582-1	Steriguard Canisters - OM582-1	om582-1	{"Uses": "Ampoules and Collapsible Bags", "Model": "SGN1", "Membrane": "Nylon", "Diameter (mm)": "47", "Pore Size (µm)": "0.45"}	Membrane: Nylon; Model: SGN1; Uses: Ampoules and Collapsible Bags; Pore Size (µm): 0.45; Diameter (mm): 47	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.787	2026-10-26 05:17:10.787
OM582-2	OM581	OM582-2	Steriguard Canisters - OM582-2	om582-2	{"Uses": "Soluble Powder in Vials", "Model": "SGN2", "Membrane": "Nylon", "Diameter (mm)": "47", "Pore Size (µm)": "0.45"}	Membrane: Nylon; Model: SGN2; Uses: Soluble Powder in Vials; Pore Size (µm): 0.45; Diameter (mm): 47	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.787	2026-10-26 05:17:10.787
OM582-3	OM581	OM582-3	Steriguard Canisters - OM582-3	om582-3	{"Uses": "Liquid in Small Vials", "Model": "SGN3", "Membrane": "Nylon", "Diameter (mm)": "47", "Pore Size (µm)": "0.45"}	Membrane: Nylon; Model: SGN3; Uses: Liquid in Small Vials; Pore Size (µm): 0.45; Diameter (mm): 47	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.787	2026-10-26 05:17:10.787
OM583-1	OM581	OM583-1	Steriguard Canisters - OM583-1	om583-1	{"Uses": "Ampoules and Collapsible Bags", "Model": "SGPV1", "Membrane": "PVDF", "Diameter (mm)": "47", "Pore Size (µm)": "0.45"}	Membrane: PVDF; Model: SGPV1; Uses: Ampoules and Collapsible Bags; Pore Size (µm): 0.45; Diameter (mm): 47	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.787	2026-10-26 05:17:10.787
OM583-2	OM581	OM583-2	Steriguard Canisters - OM583-2	om583-2	{"Uses": "Soluble Powder in Vials", "Model": "SGPV2", "Membrane": "PVDF", "Diameter (mm)": "47", "Pore Size (µm)": "0.45"}	Membrane: PVDF; Model: SGPV2; Uses: Soluble Powder in Vials; Pore Size (µm): 0.45; Diameter (mm): 47	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.787	2026-10-26 05:17:10.787
OM583-3	OM581	OM583-3	Steriguard Canisters - OM583-3	om583-3	{"Uses": "Liquid in Small Vials", "Model": "SGPV3", "Membrane": "PVDF", "Diameter (mm)": "47", "Pore Size (µm)": "0.45"}	Membrane: PVDF; Model: SGPV3; Uses: Liquid in Small Vials; Pore Size (µm): 0.45; Diameter (mm): 47	1	\N	on request	\N	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:10.787	2026-10-26 05:17:10.787
159/1	159	159/1	Adapters, Bushing, with Drip-tip - 159/1	159-1	{"Cone Size": "19/26", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 19/26	10	440.00	440.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Bushing-with-Drip-tip-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Bushing-with-Drip-tip-product-image-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Bushing-with-Drip-tip-product-image-with-infographics.webp"]	2026-10-26 05:17:11.49	2026-10-26 05:17:11.49
159A/1	159A	159A/1	Adapters, Bushing, with Drip-tip, ASTM - 159A/1	159a-1	{"Cone Size": "19/22", "Socket Size": "14/20"}	Socket Size: 14/20; Cone Size: 19/22	10	550.00	550.00	piece	t	["https://omsonslabs.com/wp-content/uploads/1.webp", "https://omsonslabs.com/wp-content/uploads/2.webp", "https://omsonslabs.com/wp-content/uploads/3.webp"]	2026-10-26 05:17:12.107	2026-10-26 05:17:12.107
163/1	163	163/1	Adapters, Reduction - 163/1	163-1	{"Cone Size": "19/26", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 19/26	10	112.00	112.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/2	163	163/2	Adapters, Reduction - 163/2	163-2	{"Cone Size": "24/29", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 24/29	10	123.00	123.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/3	163	163/3	Adapters, Reduction - 163/3	163-3	{"Cone Size": "29/32", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 29/32	10	167.00	167.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/4	163	163/4	Adapters, Reduction - 163/4	163-4	{"Cone Size": "24/29", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 24/29	10	134.00	134.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/5	163	163/5	Adapters, Reduction - 163/5	163-5	{"Cone Size": "29/32", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 29/32	10	161.00	161.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/6	163	163/6	Adapters, Reduction - 163/6	163-6	{"Cone Size": "34/35", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 34/35	10	198.00	198.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/7	163	163/7	Adapters, Reduction - 163/7	163-7	{"Cone Size": "40/38", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 40/38	10	249.00	249.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/8	163	163/8	Adapters, Reduction - 163/8	163-8	{"Cone Size": "45/40", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 45/40	10	275.00	275.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/9	163	163/9	Adapters, Reduction - 163/9	163-9	{"Cone Size": "55/44", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 55/44	10	383.00	383.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/10	163	163/10	Adapters, Reduction - 163/10	163-10	{"Cone Size": "29/32", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 29/32	10	172.00	172.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/11	163	163/11	Adapters, Reduction - 163/11	163-11	{"Cone Size": "34/35", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 34/35	10	209.00	209.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/12	163	163/12	Adapters, Reduction - 163/12	163-12	{"Cone Size": "40/38", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 40/38	10	244.00	244.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/13	163	163/13	Adapters, Reduction - 163/13	163-13	{"Cone Size": "45/40", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 45/40	10	284.00	284.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/14	163	163/14	Adapters, Reduction - 163/14	163-14	{"Cone Size": "50/42", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 50/42	10	345.00	345.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/15	163	163/15	Adapters, Reduction - 163/15	163-15	{"Cone Size": "55/44", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 55/44	10	374.00	374.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/16	163	163/16	Adapters, Reduction - 163/16	163-16	{"Cone Size": "34/35", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 34/35	10	220.00	220.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/17	163	163/17	Adapters, Reduction - 163/17	163-17	{"Cone Size": "40/38", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 40/38	10	255.00	255.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/18	163	163/18	Adapters, Reduction - 163/18	163-18	{"Cone Size": "45/40", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 45/40	10	306.00	306.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/19	163	163/19	Adapters, Reduction - 163/19	163-19	{"Cone Size": "40/38", "Socket Size": "34/35"}	Socket Size: 34/35; Cone Size: 40/38	10	317.00	317.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/20	163	163/20	Adapters, Reduction - 163/20	163-20	{"Cone Size": "45/40", "Socket Size": "34/35"}	Socket Size: 34/35; Cone Size: 45/40	10	392.00	392.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163/21	163	163/21	Adapters, Reduction - 163/21	163-21	{"Cone Size": "50/42", "Socket Size": "34/35"}	Socket Size: 34/35; Cone Size: 50/42	10	444.00	444.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-info-graphics.webp"]	2026-10-26 05:17:12.735	2026-10-26 05:17:12.735
163A/1	163A	163A/1	Adapters, Reduction, ASTM - 163A/1	163a-1	{"Cone Size": "19/22", "Socket Size": "14/20"}	Socket Size: 14/20; Cone Size: 19/22	10	145.00	145.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-product-image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-infographics.webp"]	2026-10-26 05:17:13.427	2026-10-26 05:17:13.427
163A/2	163A	163A/2	Adapters, Reduction, ASTM - 163A/2	163a-2	{"Cone Size": "24/40", "Socket Size": "14/20"}	Socket Size: 14/20; Cone Size: 24/40	10	160.00	160.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-product-image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-infographics.webp"]	2026-10-26 05:17:13.427	2026-10-26 05:17:13.427
163A/3	163A	163A/3	Adapters, Reduction, ASTM - 163A/3	163a-3	{"Cone Size": "24/40", "Socket Size": "19/22"}	Socket Size: 19/22; Cone Size: 24/40	10	176.00	176.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-product-image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-infographics.webp"]	2026-10-26 05:17:13.427	2026-10-26 05:17:13.427
163A/4	163A	163A/4	Adapters, Reduction, ASTM - 163A/4	163a-4	{"Cone Size": "29/42", "Socket Size": "24/40"}	Socket Size: 24/40; Cone Size: 29/42	10	222.00	222.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-product-image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Reduction-ASTM-infographics.webp"]	2026-10-26 05:17:13.427	2026-10-26 05:17:13.427
164/1	164	164/1	Adapters, Expansion - 164/1	164-1	{"Cone Size": "14/23", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 14/23	10	125.00	125.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164/2	164	164/2	Adapters, Expansion - 164/2	164-2	{"Cone Size": "14/23", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 14/23	10	158.00	158.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164/3	164	164/3	Adapters, Expansion - 164/3	164-3	{"Cone Size": "19/26", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 19/26	10	158.00	158.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164/4	164	164/4	Adapters, Expansion - 164/4	164-4	{"Cone Size": "14/23", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 14/23	10	194.00	194.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164/5	164	164/5	Adapters, Expansion - 164/5	164-5	{"Cone Size": "19/26", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 19/26	10	194.00	194.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164/6	164	164/6	Adapters, Expansion - 164/6	164-6	{"Cone Size": "24/29", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 24/29	10	194.00	194.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164/7	164	164/7	Adapters, Expansion - 164/7	164-7	{"Cone Size": "19/26", "Socket Size": "34/35"}	Socket Size: 34/35; Cone Size: 19/26	10	227.00	227.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164/8	164	164/8	Adapters, Expansion - 164/8	164-8	{"Cone Size": "24/29", "Socket Size": "34/35"}	Socket Size: 34/35; Cone Size: 24/29	10	244.00	244.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164/9	164	164/9	Adapters, Expansion - 164/9	164-9	{"Cone Size": "29/32", "Socket Size": "34/35"}	Socket Size: 34/35; Cone Size: 29/32	10	251.00	251.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164/10	164	164/10	Adapters, Expansion - 164/10	164-10	{"Cone Size": "24/29", "Socket Size": "40/38"}	Socket Size: 40/38; Cone Size: 24/29	10	293.00	293.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164/11	164	164/11	Adapters, Expansion - 164/11	164-11	{"Cone Size": "29/32", "Socket Size": "45/40"}	Socket Size: 45/40; Cone Size: 29/32	10	365.00	365.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Expansion-Infographics.webp"]	2026-10-26 05:17:14.108	2026-10-26 05:17:14.108
164A/1	164A	164A/1	Adapters, Expansion, ASTM - 164A/1	164a-1	{"Cone Size": "14/20", "Socket Size": "19/22"}	Socket Size: 19/22; Cone Size: 14/20	10	163.00	163.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-infographics.webp"]	2026-10-26 05:17:14.808	2026-10-26 05:17:14.808
164A/2	164A	164A/2	Adapters, Expansion, ASTM - 164A/2	164a-2	{"Cone Size": "14/20", "Socket Size": "24/40"}	Socket Size: 24/40; Cone Size: 14/20	10	206.00	206.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-infographics.webp"]	2026-10-26 05:17:14.808	2026-10-26 05:17:14.808
164A/3	164A	164A/3	Adapters, Expansion, ASTM - 164A/3	164a-3	{"Cone Size": "19/22", "Socket Size": "24/40"}	Socket Size: 24/40; Cone Size: 19/22	10	206.00	206.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-infographics.webp"]	2026-10-26 05:17:14.808	2026-10-26 05:17:14.808
164A/4	164A	164A/4	Adapters, Expansion, ASTM - 164A/4	164a-4	{"Cone Size": "24/40", "Socket Size": "29/42"}	Socket Size: 29/42; Cone Size: 24/40	10	251.00	251.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-infographics.webp"]	2026-10-26 05:17:14.808	2026-10-26 05:17:14.808
164A/5	164A	164A/5	Adapters, Expansion, ASTM - 164A/5	164a-5	{"Cone Size": "24/40", "Socket Size": "45/50"}	Socket Size: 45/50; Cone Size: 24/40	10	473.00	473.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-Product-Image-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Expansion-ASTM-infographics.webp"]	2026-10-26 05:17:14.808	2026-10-26 05:17:14.808
165/1	165	165/1	Adapters, Multiple, with Parallel Necks - 165/1	165-1	{"Cone Size": "14/23", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 14/23	1	255.00	255.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image-with-details.webp"]	2026-10-26 05:17:15.507	2026-10-26 05:17:15.507
165/2	165	165/2	Adapters, Multiple, with Parallel Necks - 165/2	165-2	{"Cone Size": "19/26", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 19/26	1	279.00	279.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image-with-details.webp"]	2026-10-26 05:17:15.507	2026-10-26 05:17:15.507
165/3	165	165/3	Adapters, Multiple, with Parallel Necks - 165/3	165-3	{"Cone Size": "19/26", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 19/26	1	293.00	293.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image-with-details.webp"]	2026-10-26 05:17:15.507	2026-10-26 05:17:15.507
165/4	165	165/4	Adapters, Multiple, with Parallel Necks - 165/4	165-4	{"Cone Size": "24/29", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 24/29	1	297.00	297.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image-with-details.webp"]	2026-10-26 05:17:15.507	2026-10-26 05:17:15.507
165/5	165	165/5	Adapters, Multiple, with Parallel Necks - 165/5	165-5	{"Cone Size": "24/29", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 24/29	1	356.00	356.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image-with-details.webp"]	2026-10-26 05:17:15.507	2026-10-26 05:17:15.507
165/6	165	165/6	Adapters, Multiple, with Parallel Necks - 165/6	165-6	{"Cone Size": "34/35", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 34/35	1	400.00	400.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image-with-details.webp"]	2026-10-26 05:17:15.507	2026-10-26 05:17:15.507
165/7	165	165/7	Adapters, Multiple, with Parallel Necks - 165/7	165-7	{"Cone Size": "29/32", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 29/32	1	464.00	464.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Multiple-with-Parallel-Neck-product-image-with-details.webp"]	2026-10-26 05:17:15.507	2026-10-26 05:17:15.507
165A/1	165A	165A/1	Adapters, Multiple, with Parallel Necks, ASTM - 165A/1	165a-1	{"Cone Size": "14/20", "Socket Size": "14/20"}	Socket Size: 14/20; Cone Size: 14/20	1	332.00	332.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image-with-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image-with-details.webp"]	2026-10-26 05:17:16.208	2026-10-26 05:17:16.208
165A/2	165A	165A/2	Adapters, Multiple, with Parallel Necks, ASTM - 165A/2	165a-2	{"Cone Size": "19/22", "Socket Size": "19/22"}	Socket Size: 19/22; Cone Size: 19/22	1	380.00	380.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image-with-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image-with-details.webp"]	2026-10-26 05:17:16.208	2026-10-26 05:17:16.208
168/4	168	168/4	Adapters, Swan Neck - 168/4	168-4	{"Cone Size": "24/29", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 24/29	1	231.00	231.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-icons.webp"]	2026-10-26 05:17:18.308	2026-10-26 05:17:18.308
165A/3	165A	165A/3	Adapters, Multiple, with Parallel Necks, ASTM - 165A/3	165a-3	{"Cone Size": "24/40", "Socket Size": "24/40"}	Socket Size: 24/40; Cone Size: 24/40	1	463.00	463.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image-with-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Parallel-Necks-ASTM-product-image-with-details.webp"]	2026-10-26 05:17:16.208	2026-10-26 05:17:16.208
166/1	166	166/1	Adapters, Multiple, with Side Socket - 166/1	166-1	{"Cone Size": "14/23", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 14/23	1	255.00	255.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-details.webp"]	2026-10-26 05:17:16.897	2026-10-26 05:17:16.897
166/2	166	166/2	Adapters, Multiple, with Side Socket - 166/2	166-2	{"Cone Size": "19/26", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 19/26	1	268.00	268.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-details.webp"]	2026-10-26 05:17:16.897	2026-10-26 05:17:16.897
166/3	166	166/3	Adapters, Multiple, with Side Socket - 166/3	166-3	{"Cone Size": "24/29", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 24/29	1	279.00	279.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-details.webp"]	2026-10-26 05:17:16.897	2026-10-26 05:17:16.897
166/4	166	166/4	Adapters, Multiple, with Side Socket - 166/4	166-4	{"Cone Size": "19/26", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 19/26	1	293.00	293.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-details.webp"]	2026-10-26 05:17:16.897	2026-10-26 05:17:16.897
166/5	166	166/5	Adapters, Multiple, with Side Socket - 166/5	166-5	{"Cone Size": "24/29", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 24/29	1	299.00	299.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-details.webp"]	2026-10-26 05:17:16.897	2026-10-26 05:17:16.897
166/6	166	166/6	Adapters, Multiple, with Side Socket - 166/6	166-6	{"Cone Size": "29/32", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 29/32	1	293.00	293.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-details.webp"]	2026-10-26 05:17:16.897	2026-10-26 05:17:16.897
166/7	166	166/7	Adapters, Multiple, with Side Socket - 166/7	166-7	{"Cone Size": "29/32", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 29/32	1	341.00	341.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-with-Side-Socket-details.webp"]	2026-10-26 05:17:16.897	2026-10-26 05:17:16.897
167/1	167	167/1	Adapters, Multiple - 167/1	167-1	{"Cone Size": "19/26", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 19/26	1	414.00	414.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-with-infographics.webp"]	2026-10-26 05:17:17.615	2026-10-26 05:17:17.615
167/2	167	167/2	Adapters, Multiple - 167/2	167-2	{"Cone Size": "24/29", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 24/29	1	425.00	425.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-with-infographics.webp"]	2026-10-26 05:17:17.615	2026-10-26 05:17:17.615
167/3	167	167/3	Adapters, Multiple - 167/3	167-3	{"Cone Size": "29/32", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 29/32	1	486.00	486.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-with-infographics.webp"]	2026-10-26 05:17:17.615	2026-10-26 05:17:17.615
167/4	167	167/4	Adapters, Multiple - 167/4	167-4	{"Cone Size": "24/29", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 24/29	1	583.00	583.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-with-infographics.webp"]	2026-10-26 05:17:17.615	2026-10-26 05:17:17.615
167/5	167	167/5	Adapters, Multiple - 167/5	167-5	{"Cone Size": "29/32", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 29/32	1	669.00	669.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Multiple-3-neck-Two-parallel-one-at-angle-with-infographics.webp"]	2026-10-26 05:17:17.615	2026-10-26 05:17:17.615
168/1	168	168/1	Adapters, Swan Neck - 168/1	168-1	{"Cone Size": "19/26", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 19/26	1	218.00	218.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-icons.webp"]	2026-10-26 05:17:18.308	2026-10-26 05:17:18.308
168/2	168	168/2	Adapters, Swan Neck - 168/2	168-2	{"Cone Size": "19/26", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 19/26	1	218.00	218.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-icons.webp"]	2026-10-26 05:17:18.308	2026-10-26 05:17:18.308
168/3	168	168/3	Adapters, Swan Neck - 168/3	168-3	{"Cone Size": "24/29", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 24/29	1	218.00	218.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-icons.webp"]	2026-10-26 05:17:18.308	2026-10-26 05:17:18.308
168/5	168	168/5	Adapters, Swan Neck - 168/5	168-5	{"Cone Size": "29/32", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 29/32	1	255.00	255.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Swan-Neck-with-icons.webp"]	2026-10-26 05:17:18.308	2026-10-26 05:17:18.308
169/1	169	169/1	Adapters, Receiver, Delivery, Short Stem - 169/1	169-1	{"Socket Size": "14/23", "Stem Length (mm)": "65"}	Socket Size: 14/23; Stem Length (mm): 65	10	121.00	121.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-with-details.webp"]	2026-10-26 05:17:19.126	2026-10-26 05:17:19.126
169/2	169	169/2	Adapters, Receiver, Delivery, Short Stem - 169/2	169-2	{"Socket Size": "19/26", "Stem Length (mm)": "65"}	Socket Size: 19/26; Stem Length (mm): 65	10	156.00	156.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-with-details.webp"]	2026-10-26 05:17:19.126	2026-10-26 05:17:19.126
169/3	169	169/3	Adapters, Receiver, Delivery, Short Stem - 169/3	169-3	{"Socket Size": "24/29", "Stem Length (mm)": "65"}	Socket Size: 24/29; Stem Length (mm): 65	10	158.00	158.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-with-details.webp"]	2026-10-26 05:17:19.126	2026-10-26 05:17:19.126
169/4	169	169/4	Adapters, Receiver, Delivery, Short Stem - 169/4	169-4	{"Socket Size": "29/32", "Stem Length (mm)": "65"}	Socket Size: 29/32; Stem Length (mm): 65	10	183.00	183.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-With-Short-Stem-with-details.webp"]	2026-10-26 05:17:19.126	2026-10-26 05:17:19.126
169A/1	169A	169A/1	Adapters, Receiver, Delivery, Long Stem - 169A/1	169a-1	{"Socket Size": "14/23", "Stem Length (mm)": "190"}	Socket Size: 14/23; Stem Length (mm): 190	10	207.00	207.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-product-details.webp"]	2026-10-26 05:17:19.817	2026-10-26 05:17:19.817
169A/2	169A	169A/2	Adapters, Receiver, Delivery, Long Stem - 169A/2	169a-2	{"Socket Size": "19/26", "Stem Length (mm)": "200"}	Socket Size: 19/26; Stem Length (mm): 200	10	244.00	244.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-product-details.webp"]	2026-10-26 05:17:19.817	2026-10-26 05:17:19.817
169A/3	169A	169A/3	Adapters, Receiver, Delivery, Long Stem - 169A/3	169a-3	{"Socket Size": "24/29", "Stem Length (mm)": "200"}	Socket Size: 24/29; Stem Length (mm): 200	10	279.00	279.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-product-details.webp"]	2026-10-26 05:17:19.817	2026-10-26 05:17:19.817
169A/4	169A	169A/4	Adapters, Receiver, Delivery, Long Stem - 169A/4	169a-4	{"Socket Size": "29/32", "Stem Length (mm)": "200"}	Socket Size: 29/32; Stem Length (mm): 200	10	352.00	352.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Delivery-Long-Stem-product-details.webp"]	2026-10-26 05:17:19.817	2026-10-26 05:17:19.817
170/1	170	170/1	Adapters, Receiver - 170/1	170-1	{"Socket Size": "14/23"}	Socket Size: 14/23	10	121.00	121.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem-with-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem-with-details.webp"]	2026-10-26 05:17:20.553	2026-10-26 05:17:20.553
170/2	170	170/2	Adapters, Receiver - 170/2	170-2	{"Socket Size": "19/26"}	Socket Size: 19/26	10	134.00	134.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem-with-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem-with-details.webp"]	2026-10-26 05:17:20.553	2026-10-26 05:17:20.553
170/3	170	170/3	Adapters, Receiver - 170/3	170-3	{"Socket Size": "24/29"}	Socket Size: 24/29	10	158.00	158.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem-with-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem-with-details.webp"]	2026-10-26 05:17:20.553	2026-10-26 05:17:20.553
170/4	170	170/4	Adapters, Receiver - 170/4	170-4	{"Socket Size": "29/32"}	Socket Size: 29/32	10	183.00	183.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem-with-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapters-Receiver-Straight-Stem-with-details.webp"]	2026-10-26 05:17:20.553	2026-10-26 05:17:20.553
171/1	171	171/1	Adapters, Receiver, Bend with Vent - 171/1	171-1	{"Cone Size": "14/23", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 14/23	2	218.00	218.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-with-infographics.webp"]	2026-10-26 05:17:21.257	2026-10-26 05:17:21.257
171/2	171	171/2	Adapters, Receiver, Bend with Vent - 171/2	171-2	{"Cone Size": "19/26", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 19/26	2	244.00	244.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-with-infographics.webp"]	2026-10-26 05:17:21.257	2026-10-26 05:17:21.257
171/3	171	171/3	Adapters, Receiver, Bend with Vent - 171/3	171-3	{"Cone Size": "24/29", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 24/29	2	255.00	255.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-with-infographics.webp"]	2026-10-26 05:17:21.257	2026-10-26 05:17:21.257
171/4	171	171/4	Adapters, Receiver, Bend with Vent - 171/4	171-4	{"Cone Size": "24/29", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 24/29	2	304.00	304.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-with-infographics.webp"]	2026-10-26 05:17:21.257	2026-10-26 05:17:21.257
171/5	171	171/5	Adapters, Receiver, Bend with Vent - 171/5	171-5	{"Cone Size": "29/32", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 29/32	2	464.00	464.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-product-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Bend-with-Vent-with-infographics.webp"]	2026-10-26 05:17:21.257	2026-10-26 05:17:21.257
171A/1	171A	171A/1	Adapters, Receiver, Bend with Vent, ASTM - 171A/1	171a-1	{"Cone Size": "24/40", "Socket Size": "24/40"}	Socket Size: 24/40; Cone Size: 24/40	2	396.00	396.00	piece	t	["https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEvtrhSWqmZ3V_Amn2sVLiSKikYCGjD1D3kId96Vw1qd-9FmflWdYeAq8&s=10"]	2026-10-26 05:17:21.981	2026-10-26 05:17:21.981
172/1	172	172/1	Adapters, Receiver, Angled, with Vacuum Tubing - 172/1	172-1	{"Cone Size": "14/23", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 14/23	2	248.00	248.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-with-details.webp"]	2026-10-26 05:17:22.577	2026-10-26 05:17:22.577
172/2	172	172/2	Adapters, Receiver, Angled, with Vacuum Tubing - 172/2	172-2	{"Cone Size": "19/26", "Socket Size": "14/23"}	Socket Size: 14/23; Cone Size: 19/26	2	255.00	255.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-with-details.webp"]	2026-10-26 05:17:22.577	2026-10-26 05:17:22.577
172/3	172	172/3	Adapters, Receiver, Angled, with Vacuum Tubing - 172/3	172-3	{"Cone Size": "19/26", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 19/26	2	262.00	262.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-with-details.webp"]	2026-10-26 05:17:22.577	2026-10-26 05:17:22.577
172/4	172	172/4	Adapters, Receiver, Angled, with Vacuum Tubing - 172/4	172-4	{"Cone Size": "24/29", "Socket Size": "19/26"}	Socket Size: 19/26; Cone Size: 24/29	2	270.00	270.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-with-details.webp"]	2026-10-26 05:17:22.577	2026-10-26 05:17:22.577
172/5	172	172/5	Adapters, Receiver, Angled, with Vacuum Tubing - 172/5	172-5	{"Cone Size": "24/29", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 24/29	2	314.00	314.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-with-details.webp"]	2026-10-26 05:17:22.577	2026-10-26 05:17:22.577
172/6	172	172/6	Adapters, Receiver, Angled, with Vacuum Tubing - 172/6	172-6	{"Cone Size": "29/32", "Socket Size": "24/29"}	Socket Size: 24/29; Cone Size: 29/32	2	352.00	352.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-with-details.webp"]	2026-10-26 05:17:22.577	2026-10-26 05:17:22.577
172/7	172	172/7	Adapters, Receiver, Angled, with Vacuum Tubing - 172/7	172-7	{"Cone Size": "29/32", "Socket Size": "29/32"}	Socket Size: 29/32; Cone Size: 29/32	2	425.00	425.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-infographics.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Receiver-Angled-with-Vacuum-Tubing-with-details.webp"]	2026-10-26 05:17:22.577	2026-10-26 05:17:22.577
172A/1	172A	172A/1	Adapters, Receiver, Angled, with Vacuum Tubing, ASTM - 172A/1	172a-1	{"Cone Size": "14/20", "Socket Size": "14/20"}	Socket Size: 14/20; Cone Size: 14/20	2	321.00	321.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-with-infographics.webp"]	2026-10-26 05:17:23.289	2026-10-26 05:17:23.289
172A/2	172A	172A/2	Adapters, Receiver, Angled, with Vacuum Tubing, ASTM - 172A/2	172a-2	{"Cone Size": "19/22", "Socket Size": "19/22"}	Socket Size: 19/22; Cone Size: 19/22	2	341.00	341.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-with-infographics.webp"]	2026-10-26 05:17:23.289	2026-10-26 05:17:23.289
172A/3	172A	172A/3	Adapters, Receiver, Angled, with Vacuum Tubing, ASTM - 172A/3	172a-3	{"Cone Size": "24/40", "Socket Size": "24/40"}	Socket Size: 24/40; Cone Size: 24/40	2	407.00	407.00	piece	t	["https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-product-image.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-with-details.webp", "https://omsonslabs.com/wp-content/uploads/Adapter-Distillation-105°-with-infographics.webp"]	2026-10-26 05:17:23.289	2026-10-26 05:17:23.289
\.


--
-- Data for Name: Report; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Report" (id, name, type, filters, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Role; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Role" (id, name, description, "createdAt", "updatedAt") FROM stdin;
cmwes0gd90000yr41r77oev32	SALES TEAM	Imported from staff designation: SALES TEAM	2026-11-13 09:30:21.783	2026-11-13 09:30:21.783
cmwes0im10002yr414d8mz7ik	MARKETING MANAGER	Imported from staff designation: MARKETING MANAGER	2026-11-13 09:30:24.698	2026-11-13 09:30:24.698
cmwes0kqu0004yr41cg6onuss	BDM	Imported from staff designation: BDM	2026-11-13 09:30:27.462	2026-11-13 09:30:27.462
cmwes0mvi0006yr411j8v5hoj	ASM	Imported from staff designation: ASM	2026-11-13 09:30:30.223	2026-11-13 09:30:30.223
cmwes0oyz0008yr41riso84sl	RSM	Imported from staff designation: RSM	2026-11-13 09:30:32.939	2026-11-13 09:30:32.939
cmwes0r3m000ayr41aoifpozp	SALES MANAGER	Imported from staff designation: SALES MANAGER	2026-11-13 09:30:35.699	2026-11-13 09:30:35.699
cmwes0tac000cyr41d8bnxuju	NSM	Imported from staff designation: NSM	2026-11-13 09:30:38.533	2026-11-13 09:30:38.533
cmwes0vf0000eyr41ff0xg1hi	Sales Manager	Imported from staff designation: Sales Manager	2026-11-13 09:30:41.292	2026-11-13 09:30:41.292
cmwes0xjo000gyr41q68utimb	Sales Manger	Imported from staff designation: Sales Manger	2026-11-13 09:30:44.053	2026-11-13 09:30:44.053
cmwes12es000kyr41p6z4pcr0	sales manager	Imported from staff designation: sales manager	2026-11-13 09:30:50.356	2026-11-13 09:30:50.356
cmwes18m1000pyr41njpm4on6	Rsm	Imported from staff designation: Rsm	2026-11-13 09:30:58.393	2026-11-13 09:30:58.393
cmwes1c1l000syr41i7pjy2sh	TESTWR	Imported from staff designation: TESTWR	2026-11-13 09:31:02.841	2026-11-13 09:31:02.841
cmwes1fkl000vyr41fkfrmkse	warehouse	Imported from staff designation: warehouse	2026-11-13 09:31:07.304	2026-11-13 09:31:07.304
cmwes1j25000yyr41r5nji1cn	Area Sales Manager	Imported from staff designation: Area Sales Manager	2026-11-13 09:31:11.934	2026-11-13 09:31:11.934
cmwes1l920010yr411kidx8xw	admin	Full CRM access	2026-11-13 09:31:14.774	2026-11-13 09:31:14.774
cmxa7fwz90010psf6ncn6316t	Staff	Imported from staff designation: Staff	2026-12-05 09:23:08.853	2026-12-05 09:23:08.853
cmxejh3zc0004j9u6prj7p5h7	SM	SM hierarchy role	2026-12-08 10:11:04.68	2026-12-08 10:11:04.68
cmxflkc3o000fmzx1qwqilgbv	Admin	Admin hierarchy role	2026-12-09 03:57:20.581	2026-12-09 03:57:20.581
\.


--
-- Data for Name: RolePermission; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."RolePermission" ("roleId", "permissionId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Segment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Segment" (id, name, description, "objectType", filters, "isDeleted", "createdById", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Setting; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Setting" (id, key, value, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Task; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Task" (id, title, "dueAt", priority, "doneAt", "leadId", "assigneeId", "createdAt", "updatedAt", "companyId", "reminderAt", "taskType", queue, notes, status, "contactId") FROM stdin;
cmxg0rpcu0002kq43mqr119p7	testr	2026-12-09 11:04:00	\N	2026-12-11 04:42:59.206	\N	cmxa8afz600167dmq8ts7bg9a	2026-12-09 11:02:58.483	2026-12-11 04:42:59.207	cmxg06shb0004yqfd5ejhsv1q	\N	TODO	\N	\N	COMPLETED	\N
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."User" (id, email, "passwordHash", name, phone, "refreshTokenHash", "isActive", "createdAt", "updatedAt", designation, "sourceStaffId", "managerId") FROM stdin;
cmxa876od0018zm4js7i5yvii	ravi@omsonsnsi.com	$2b$12$72O/HJwONAT1qbQP1BMDUePMbO7rp/om8vVYKuWxNzKwjyRFwjOny	RAVINDER SHARMA	\N	$2b$12$yDqvlhJUI38OzUYJ7YewaeI2bI6lp6o1MuKwOCbylyqdL1eNbWH2y	t	2026-12-05 09:44:21.134	2026-12-10 10:04:01.826	Admin	\N	\N
cmwes0lpw0005yr41ura532kt	sales.amd@omsonsnsi.com	$2b$12$g4LY.g2TcAhBUsx1vHrtLe8538YXlKW1effbeczT1pT6g31JJAop.	KAMALPREET SINGH	\N	\N	t	2026-11-13 09:30:28.724	2026-12-09 04:20:57.525	RSM	270	cmwes0u93000dyr41ocd4s5p7
cmwes0pvs0009yr41fe3b8wq8	rsmn1@omsonsnsi.com	$2b$12$86.2jSPX5GyzuikDLir9j.ybkuEXc5eedefANFbNblUvaL87xgInm	SURJEET SAINI	\N	\N	t	2026-11-13 09:30:34.12	2026-12-09 04:21:02.91	\N	\N	\N
cmwes0u93000dyr41ocd4s5p7	susheel.kumar@omsonsnsi.com	$2b$12$UhaUwLJdZ7QZkl8WenHWZ.Q5LL8h9.SgErnj2C.TSGtK/isR40RGO	SUSHEEL KUMAR	\N	\N	t	2026-11-13 09:30:39.783	2026-12-09 04:21:08.72	NSM	268	\N
cmwes0wdl000fyr41u7mvti8h	sales.edu@omsonsnsi.com	$2b$12$ZVGmz21QIoMy2LSfCOsGwO59AcT/UgqB96D500KIUqxlz0AdOn8FC	Pardeep Kumar	\N	\N	t	2026-11-13 09:30:42.537	2026-12-09 04:21:11.451	ASM	285	cmxeji4t8000vj9u6tun9ao0e
cmwes0yh7000hyr417ljw5cys	sales.delhi@omsonsnsi.com	$2b$12$BaI8wKO5s5oE5o6GAxERDurQ0QTXsI38.1K1uiNnq0vCdfSsq15Iy	RAHUL	\N	\N	t	2026-11-13 09:30:45.259	2026-12-09 04:21:14.153	SM	286	cmxejhs6v000mj9u6nfwhw6op
cmwes0zu9000iyr41nw8o6cmy	vinodkumar.p@omsonsnsi.com	$2b$12$XMRv4p8Mxscgi8jdKzrSfuj9J7wc.5w/VGVFrTWoOLK/75wrKGEu2	Vinod kumar	\N	\N	t	2026-11-13 09:30:47.025	2026-12-09 04:21:15.888	ASM	287	cmwes0ntj0007yr41lfjwq4tp
cmwes118k000jyr41z7l5vjef	sravan@omsonsnsi.com	$2b$12$EJLdOrsjYLttmx5trptg3uD6skWh.F6Nl.4I8/s6F0XOGIWs9/lPC	Sravan Kumar Reddy	\N	\N	t	2026-11-13 09:30:48.836	2026-12-09 04:21:17.633	ASM	288	cmwes0ntj0007yr41lfjwq4tp
cmwes14sl000myr41hyfo3i43	mayank@omsonsnsi.com	$2b$12$QbMkoZOi1.wTdj07l1mijezPax7Jrz9mrC0onmZ9S605mh9LN.9R2	Mayank Gupta	\N	\N	t	2026-11-13 09:30:53.445	2026-12-09 04:21:22.563	\N	\N	\N
cmwes163y000nyr41ec0xnl4e	sales.brc@omsonsnsi.com	$2b$12$QreJBRHtQRFuhjNXWfiYouajiNCdUZGmVawGR6El7XtcyPGRxK8i.	Rupesh Singh	\N	\N	t	2026-11-13 09:30:55.15	2026-12-09 04:21:24.307	ASM	271	cmwes0lpw0005yr41ura532kt
cmwes17ff000oyr41pie27ssy	sales.nk@omsonsnsi.com	$2b$12$35hFa8FtHC2Sn.3hKcBDE.PLOAPym2nUu7E0OkdPtEVPNATqTwHqq	Deepak Wagh	\N	\N	t	2026-11-13 09:30:56.859	2026-12-09 04:21:26	ASM	290	cmwes0lpw0005yr41ura532kt
cmwes19j8000qyr41ybhwygz7	rsm.e1@omsonsnsi.com	$2b$12$I2u0PeoRqM8H81yLOQy3gObdVx3Z3KZnMPboFiW6g4JJIYizVqGNO	Abhishek Panda	\N	\N	t	2026-11-13 09:30:59.589	2026-12-09 04:21:28.688	RSM	291	cmwes0u93000dyr41ocd4s5p7
cmwes1cz7000tyr41hpq9vl5y	test@test.com	$2b$12$FCA7tK9Z9WYtV8rdKK9m0eWDMpslJPMvLihWgyO93U44tjdsZZVuG	TEST	\N	\N	t	2026-11-13 09:31:04.051	2026-12-09 04:21:33.171	\N	\N	\N
cmwes1ebr000uyr41d117ae74	sales.tn@omsonsnsi.com	$2b$12$CawYqpKt2q07d/gqiWvRRuwheGlxh4bMl/9yll0Y7aeaOrHB4YyUa	VIJAYA	\N	\N	t	2026-11-13 09:31:05.799	2026-12-09 04:21:34.969	ASM	293	\N
cmwes1gic000wyr41ezmgusjt	warehouse.amd@omsonsnsi.com	$2b$12$jz4R5ypgnQzWkbE06WsK/OFgs8hkN5A157Hy.p1FhlaE1Q.b8Eyda	warehouse	\N	\N	t	2026-11-13 09:31:08.628	2026-12-09 04:21:38.33	Staff	273	cmwes0s40000byr41eyom2j5h
cmxejhe7k000cj9u69x8gse2z	asmcentral1@ap.com	$2b$12$lK84k0k8QaVrLECrXl9JyOMp4sfEPppSg.IBHTGVGv3cr7CdF7ybW	ASM CENTRAL 1 AP	\N	\N	f	2026-12-08 10:11:17.936	2026-12-08 10:12:01.134	ASM	277	cmwes0ntj0007yr41lfjwq4tp
cmwes1hvm000xyr41nl7jskh5	ashu.kumar@omsonsnsi.com	$2b$12$2lOcmKq5SBACStQ0XVbi/.lZFM3N8F0GjSS6TxCokEZqd0pNg7g1.	ASHU KUMAR	\N	\N	t	2026-11-13 09:31:10.403	2026-12-09 04:21:40.065	ASM	294	cmwes0lpw0005yr41ura532kt
cmxa7fzsj0012psf65fducbb9	export@omsonsnsi.com	$2b$12$CYnbokrb.Uv6UJShAkrEx.CN9M.X4UWCgFarBYE51TWpgU5FOEnVi	POOJA BHARGAV	\N	$2b$12$2mMKFP0fEJXpSwTlu6aAb.NGtdM/cAljVs9.WqnSpwv64cKbWS.zO	t	2026-12-05 09:23:12.367	2026-12-10 05:10:31.094	\N	\N	\N
cmxa7g2p70014psf6dou8pfzo	assist@omsonsnsi.com	$2b$12$FF8gaBkqxsrwtSOO4hH9ROKTuDQqZmafzlsXg8Pt9xEOZeTesseq2	PARIKSHIT MODGIL	\N	\N	t	2026-12-05 09:23:16.267	2026-12-11 06:55:07.631	\N	\N	\N
cmwes1k0z000zyr419bt3bgln	mpjagan@omsonsnsi.com	$2b$12$w/qLxTKVY.PReKUvBQrUVuYoJ8FnX4ShkLLNCfrakCOX/Z2MSUxNe	M P JAGAN	\N	\N	t	2026-11-13 09:31:13.188	2026-12-09 04:21:42.779	ASM	295	cmwes0ntj0007yr41lfjwq4tp
cmxa7g48d0015psf61beusfe6	salesexport3@omsonsnsi.com	$2b$12$jMayT966pLx5bledrgWDRuCmGb0uJNycMiDlFFIpFMKuZ90A9g.1C	HIMANI BANSAL	\N	\N	t	2026-12-05 09:23:18.253	2026-12-11 07:11:18.503	\N	\N	\N
cmxa7g17g0013psf620k532vx	salesexport@omsonsnsi.com	$2b$12$2VkkUjaj/6cb6APNjBHt2.0.kGQuPvl9Gcp4aYrMk6nopXe33ZxXC	KOMAL THAKUR	\N	$2b$12$bOAEUsTJ2AdTxzUT.7gVFuMWLLl.IlKaXkwMeRXjdF33BSvI8NaUK	t	2026-12-05 09:23:14.332	2026-12-12 03:55:00.488	\N	\N	\N
cmxa7fxzl0011psf6l7xnhqp2	business@omsonsnsi.com	$2b$12$Z6Zsmqm32YDetQLW/IB99esat662dXUHglsHBV4e5A5LyKwzRicYS	DINESH KAPIL	\N	$2b$12$/AM4lB4t4um6wdi59l6/7.sv85rhXJcZQfsrafxUEtZeMNvQARlom	t	2026-12-05 09:23:10.162	2026-12-12 05:37:07.317	\N	\N	\N
cmxa8afz600167dmq8ts7bg9a	devsoftmiri@gmail.com	$2b$12$tPf8dnBhEStefLBU6iZJGu/wqaL1e5ibphQpi70KBbut0DnsLdY0O	Hardik	\N	$2b$12$seSrZ5qeIFzILTuTdztVYO8N3TZ3KJTybp9bGEPZgaDFaIcmtVonq	t	2026-12-05 09:46:53.155	2026-12-11 07:11:30.005	Admin	\N	\N
cmwes0jk60003yr4158fkrygj	sales.chd1@omsonsnsi.com	$2b$12$SQ6ipirmUbOPkDgCvNub/OgLSOQGlCwHs0KjLbjLTk59N1lhQ7MPK	NEERAJ SHARMA	\N	\N	t	2026-11-13 09:30:25.926	2026-12-09 04:20:54.842	ASM	282	cmxeji4t8000vj9u6tun9ao0e
cmwes13cu000lyr41rcsvv3fa	durgakiran@omsonsnsi.com	$2b$12$tzsljTprWEDTjWNRv3z87.uTie90c.UI15smiluq9Hme5F6vIaF3K	Durga Kiran	\N	\N	t	2026-11-13 09:30:51.583	2026-12-09 04:21:20.69	ASM	289	cmwes0ntj0007yr41lfjwq4tp
cmwes1awj000ryr41a7md1t6c	sales.ne@omsonsnsi.com	$2b$12$ReNGDI1FStOOPSc8yuQPYOsNn94LZJ5qLFTstL/IujKAY1dDmYHU.	Rajib	\N	\N	t	2026-11-13 09:31:01.363	2026-12-09 04:21:30.433	ASM	292	cmwes19j8000qyr41ybhwygz7
cmxejhpfs000kj9u60a8hqykq	mayankgupta@omsonsnsi.com	$2b$12$.3vhvpS2IJUCmwqRHEB7CeGA/UeTDi76NjklZkfVWNiQUcAtKrh2G	Mayank Gupta	\N	\N	t	2026-12-08 10:11:32.489	2026-12-08 10:12:05.703	ASM	272	cmwes0lpw0005yr41ura532kt
cmxejhs6v000mj9u6nfwhw6op	naveen.jangid@omsonsnsi.com	$2b$12$mnkBLQkGz.L4QoFXeBIx3.Q.u1MwUwbxZ4srMrYP2QuyCSGR9W0zi	NAVEEN KUMAR JANGID	\N	\N	t	2026-12-08 10:11:36.056	2026-12-08 10:12:06.795	ASM	304	\N
cmxejhuza000oj9u62164gkui	pankaj.rajput@omsonsnsi.com	$2b$12$SB4LigWl2S0eLu8T/r75X.ytJOGGN4PTFIW6Hxxls7EFe/5XwRnce	PANKAJ KUMAR LAXMAN SING RAJPUT	\N	\N	t	2026-12-08 10:11:39.67	2026-12-08 10:12:07.885	ASM	297	cmwes0lpw0005yr41ura532kt
cmxeji7nl000xj9u6dml7w6ci	sales.amd1@omsonsnsi.com	$2b$12$Az3/qbNqaEjsiqpK09qA/.lZJRGFv6OjvPhMssytamJe7NrZlM9gW	Tinku Rajput	\N	\N	t	2026-12-08 10:11:56.097	2026-12-08 10:12:12.938	SM	296	cmwes0lpw0005yr41ura532kt
cmxejh8kk0008j9u6nd3b4kaz	devbigu@gmail.com	$2b$12$x0nNmu89haN3RIrp0ymDxuHaPqJ5o52z/sxcqDcEAHwU0njHGteyS	Aditya Setia	\N	\N	f	2026-12-08 10:11:10.628	2026-12-08 11:18:07.024	Staff	274	cmwes0s40000byr41eyom2j5h
cmxeji4t8000vj9u6tun9ao0e	rsm.n1@omsonsnsi.com	$2b$12$OyOouijFYMHHGI5gkCQAHeNENQw6kXLc9ubCuZ21/XVcTNtofPwuG	Surjeet Saini	\N	\N	t	2026-12-08 10:11:52.412	2026-12-08 10:12:11.808	RSM	269	cmwes0u93000dyr41ocd4s5p7
cmwes0hfe0001yr41hww3hr9b	sales@omsonsnsi.com	$2b$12$R8Xgy1bCtlG.YY/wMED8z.THlk6lrDCNVGl0PoKGs5jzmuldhoNwe	MANPREET SINGH	\N	\N	t	2026-11-13 09:30:23.162	2026-12-09 04:20:52.084	Staff	276	cmwes0s40000byr41eyom2j5h
cmwes0ntj0007yr41lfjwq4tp	gowtham@omsonsnsi.com	$2b$12$8FDGVKPMEkjt6BW2x.R.Y.DoyAxW.MjI.8s0Tj0Bjh50Dw/V6Z.c2	GOWTHAM KUMAR	\N	\N	t	2026-11-13 09:30:31.447	2026-12-09 04:21:00.196	RSM	283	cmwes0u93000dyr41ocd4s5p7
cmwes0s40000byr41eyom2j5h	himanshu@omsonsnsi.com	$2b$12$Uc7WGNncHmmDWu6/uaO3QO5l85zY3vsCjvbFffPD2QI1u8nRNVhEm	HIMANSHU SHARMA	\N	\N	t	2026-11-13 09:30:36.907	2026-12-09 04:21:05.582	SM	284	cmxeji4t8000vj9u6tun9ao0e
cmxejh74r0007j9u63rfep4m8	adesh.singh@omsonsnsi.com	$2b$12$IizSSM3uQCHFpi58xEGAMuzV1k9XJ2aRdeCmfz2RZdTyfRsM0oaXC	Adesh Singh	\N	\N	t	2026-12-08 10:11:08.764	2026-12-08 11:13:14.401	ASM	313	cmwes0lpw0005yr41ura532kt
cmxejhnzl000jj9u6pt699krc	sales11@omsonsnsi.com	$2b$12$bAirGKUzWFqi5BaQx5QVaOboDljeSUQnkzwqgxWID2vvdeRgUsP2S	MANPREET SINGH	\N	\N	f	2026-12-08 10:11:30.609	2026-12-08 11:18:07.024	Staff	281	cmwes0s40000byr41eyom2j5h
cmwes1m7d0011yr41zz1fqw52	admin@omsons.com	$2b$12$Hu3U1RyUO7tI3c9vjxh4Z.gXqwc2W.7ocj3GaRcwgRFKssVl.pXba	Omsons Admin	\N	\N	t	2026-11-13 09:31:16.009	2026-12-11 04:14:07.573	Admin	\N	\N
\.


--
-- Data for Name: UserRole; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."UserRole" ("userId", "roleId", "createdAt", "updatedAt") FROM stdin;
cmwes0hfe0001yr41hww3hr9b	cmwes0gd90000yr41r77oev32	2026-11-13 09:30:23.733	2026-11-13 09:30:23.733
cmwes0jk60003yr4158fkrygj	cmwes0im10002yr414d8mz7ik	2026-11-13 09:30:26.478	2026-11-13 09:30:26.478
cmwes0lpw0005yr41ura532kt	cmwes0kqu0004yr41cg6onuss	2026-11-13 09:30:29.234	2026-11-13 09:30:29.234
cmwes0ntj0007yr41lfjwq4tp	cmwes0mvi0006yr411j8v5hoj	2026-11-13 09:30:31.979	2026-11-13 09:30:31.979
cmwes0pvs0009yr41fe3b8wq8	cmwes0oyz0008yr41riso84sl	2026-11-13 09:30:34.674	2026-11-13 09:30:34.674
cmwes0s40000byr41eyom2j5h	cmwes0r3m000ayr41aoifpozp	2026-11-13 09:30:37.55	2026-11-13 09:30:37.55
cmwes0u93000dyr41ocd4s5p7	cmwes0tac000cyr41d8bnxuju	2026-11-13 09:30:40.349	2026-11-13 09:30:40.349
cmwes0wdl000fyr41u7mvti8h	cmwes0vf0000eyr41ff0xg1hi	2026-11-13 09:30:43.085	2026-11-13 09:30:43.085
cmwes0yh7000hyr417ljw5cys	cmwes0xjo000gyr41q68utimb	2026-11-13 09:30:45.773	2026-11-13 09:30:45.773
cmwes0zu9000iyr41nw8o6cmy	cmwes0vf0000eyr41ff0xg1hi	2026-11-13 09:30:47.558	2026-11-13 09:30:47.558
cmwes118k000jyr41z7l5vjef	cmwes0vf0000eyr41ff0xg1hi	2026-11-13 09:30:49.389	2026-11-13 09:30:49.389
cmwes13cu000lyr41rcsvv3fa	cmwes12es000kyr41p6z4pcr0	2026-11-13 09:30:52.117	2026-11-13 09:30:52.117
cmwes14sl000myr41hyfo3i43	cmwes0mvi0006yr411j8v5hoj	2026-11-13 09:30:53.976	2026-11-13 09:30:53.976
cmwes163y000nyr41ec0xnl4e	cmwes0mvi0006yr411j8v5hoj	2026-11-13 09:30:55.69	2026-11-13 09:30:55.69
cmwes17ff000oyr41pie27ssy	cmwes0vf0000eyr41ff0xg1hi	2026-11-13 09:30:57.398	2026-11-13 09:30:57.398
cmwes19j8000qyr41ybhwygz7	cmwes18m1000pyr41njpm4on6	2026-11-13 09:31:00.135	2026-11-13 09:31:00.135
cmwes1awj000ryr41a7md1t6c	cmwes0vf0000eyr41ff0xg1hi	2026-11-13 09:31:01.889	2026-11-13 09:31:01.889
cmwes1cz7000tyr41hpq9vl5y	cmwes1c1l000syr41i7pjy2sh	2026-11-13 09:31:04.605	2026-11-13 09:31:04.605
cmwes1ebr000uyr41d117ae74	cmwes0r3m000ayr41aoifpozp	2026-11-13 09:31:06.314	2026-11-13 09:31:06.314
cmwes1gic000wyr41ezmgusjt	cmwes1fkl000vyr41fkfrmkse	2026-11-13 09:31:09.14	2026-11-13 09:31:09.14
cmwes1hvm000xyr41nl7jskh5	cmwes0r3m000ayr41aoifpozp	2026-11-13 09:31:10.91	2026-11-13 09:31:10.91
cmwes1k0z000zyr419bt3bgln	cmwes1j25000yyr41r5nji1cn	2026-11-13 09:31:13.713	2026-11-13 09:31:13.713
cmwes1m7d0011yr41zz1fqw52	cmwes1l920010yr411kidx8xw	2026-11-13 09:31:16.554	2026-11-13 09:31:16.554
cmxa7fxzl0011psf6l7xnhqp2	cmxa7fwz90010psf6ncn6316t	2026-12-05 09:23:10.716	2026-12-05 09:23:10.716
cmxa7fzsj0012psf65fducbb9	cmxa7fwz90010psf6ncn6316t	2026-12-05 09:23:13.105	2026-12-05 09:23:13.105
cmxa7g17g0013psf620k532vx	cmxa7fwz90010psf6ncn6316t	2026-12-05 09:23:14.935	2026-12-05 09:23:14.935
cmxa7g2p70014psf6dou8pfzo	cmxa7fwz90010psf6ncn6316t	2026-12-05 09:23:16.805	2026-12-05 09:23:16.805
cmxa7g48d0015psf61beusfe6	cmxa7fwz90010psf6ncn6316t	2026-12-05 09:23:18.861	2026-12-05 09:23:18.861
cmxa876od0018zm4js7i5yvii	cmwes1l920010yr411kidx8xw	2026-12-05 09:44:21.815	2026-12-05 09:44:21.815
cmxa8afz600167dmq8ts7bg9a	cmxa7fwz90010psf6ncn6316t	2026-12-05 09:46:53.705	2026-12-05 09:46:53.705
cmwes19j8000qyr41ybhwygz7	cmwes0oyz0008yr41riso84sl	2026-12-08 10:11:07.532	2026-12-08 10:11:07.532
cmxejh74r0007j9u63rfep4m8	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:09.321	2026-12-08 10:11:09.321
cmxejh8kk0008j9u6nd3b4kaz	cmxa7fwz90010psf6ncn6316t	2026-12-08 10:11:11.159	2026-12-08 10:11:11.159
cmwes1gic000wyr41ezmgusjt	cmxa7fwz90010psf6ncn6316t	2026-12-08 10:11:12.977	2026-12-08 10:11:12.977
cmwes0hfe0001yr41hww3hr9b	cmxa7fwz90010psf6ncn6316t	2026-12-08 10:11:14.78	2026-12-08 10:11:14.78
cmwes1hvm000xyr41nl7jskh5	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:16.709	2026-12-08 10:11:16.709
cmxejhe7k000cj9u69x8gse2z	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:18.499	2026-12-08 10:11:18.499
cmwes17ff000oyr41pie27ssy	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:20.339	2026-12-08 10:11:20.339
cmwes0ntj0007yr41lfjwq4tp	cmwes0oyz0008yr41riso84sl	2026-12-08 10:11:22.173	2026-12-08 10:11:22.173
cmwes0s40000byr41eyom2j5h	cmxejh3zc0004j9u6prj7p5h7	2026-12-08 10:11:23.962	2026-12-08 10:11:23.962
cmwes0lpw0005yr41ura532kt	cmwes0oyz0008yr41riso84sl	2026-12-08 10:11:25.748	2026-12-08 10:11:25.748
cmwes1k0z000zyr419bt3bgln	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:27.536	2026-12-08 10:11:27.536
cmwes118k000jyr41z7l5vjef	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:29.338	2026-12-08 10:11:29.338
cmxejhnzl000jj9u6pt699krc	cmxa7fwz90010psf6ncn6316t	2026-12-08 10:11:31.157	2026-12-08 10:11:31.157
cmxejhpfs000kj9u60a8hqykq	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:33.035	2026-12-08 10:11:33.035
cmwes1ebr000uyr41d117ae74	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:34.818	2026-12-08 10:11:34.818
cmxejhs6v000mj9u6nfwhw6op	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:36.617	2026-12-08 10:11:36.617
cmwes0jk60003yr4158fkrygj	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:38.405	2026-12-08 10:11:38.405
cmxejhuza000oj9u62164gkui	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:40.219	2026-12-08 10:11:40.219
cmwes0wdl000fyr41u7mvti8h	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:42.075	2026-12-08 10:11:42.075
cmwes0zu9000iyr41nw8o6cmy	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:43.874	2026-12-08 10:11:43.874
cmwes0yh7000hyr417ljw5cys	cmxejh3zc0004j9u6prj7p5h7	2026-12-08 10:11:45.659	2026-12-08 10:11:45.659
cmwes1awj000ryr41a7md1t6c	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:47.587	2026-12-08 10:11:47.587
cmwes13cu000lyr41rcsvv3fa	cmwes0mvi0006yr411j8v5hoj	2026-12-08 10:11:49.366	2026-12-08 10:11:49.366
cmxeji4t8000vj9u6tun9ao0e	cmwes0oyz0008yr41riso84sl	2026-12-08 10:11:53.01	2026-12-08 10:11:53.01
cmxeji7nl000xj9u6dml7w6ci	cmxejh3zc0004j9u6prj7p5h7	2026-12-08 10:11:56.699	2026-12-08 10:11:56.699
cmxa8afz600167dmq8ts7bg9a	cmwes1l920010yr411kidx8xw	2026-12-08 11:16:14.282	2026-12-08 11:16:14.282
cmxa8afz600167dmq8ts7bg9a	cmxflkc3o000fmzx1qwqilgbv	2026-12-09 03:57:21.532	2026-12-09 03:57:21.532
\.


--
-- Data for Name: Visit; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Visit" (id, purpose, "visitedAt", location, "dealerId", "userId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
b4a1e770-d51b-4236-9565-aa2407ce4b2a	71b5477cae0167529550d37856a549e7f33f2323644a9d76f7a45413a44e6599	2026-10-21 08:17:15.071392+00	20261013063155_test	\N	\N	2026-10-21 08:17:14.386886+00	1
897b9eb2-f0c5-4442-8745-71ff6746a6b9	b345e8d37fa8abce301ec857622a2d3c19970cc925ae05eca74f50cef05db3ed	2026-10-29 03:57:19.095018+00	20261029130000_add_company_lifecycle_stage	\N	\N	2026-10-29 03:57:18.476167+00	1
f14438d1-5ce6-4a35-89f5-3639ce43b8bd	b74d639d2d57a14f2a3535da4e1ba5bad3a4686a5dc2e04e677624997b508da0	2026-10-21 08:17:15.851525+00	20261016090000_add_deals	\N	\N	2026-10-21 08:17:15.276812+00	1
6b53bb90-3f3b-4270-9470-cf4f026018fc	eafab3c84dbac90740dc5c5854bf6cfdb69e956340a6c5f19d1ea1fa3af00fc2	2026-10-22 04:11:27.180291+00	20261022100000_manufacturing_sort_fields	\N	\N	2026-10-22 04:11:26.524584+00	1
5e451641-507f-46ad-b7dc-181011bf0071	079b84edaea5e7d5c8a0d9381aa13bc85ecc544e2438483d29b1796d99bc09bd	2026-10-21 08:17:16.569414+00	20261020120000_company_hierarchy_regions	\N	\N	2026-10-21 08:17:16.058664+00	1
ea56fb2a-36af-4131-9090-81a4894cc371	0857d6a309a8f4a2d21e43c53cfc3ad0f3193037ae0e847f2312e19a3068349d	2026-10-21 08:17:17.391475+00	20261020130000_company_workspace	\N	\N	2026-10-21 08:17:16.80025+00	1
ae587ef4-db90-402f-b5a7-ffe694adca4a	62defd237ff01d44f48b7c1ef83b890b1adf3ca20fe85f3e4e7481d637ff20fb	\N	20261026130000_add_persistent_pipelines	A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 20261026130000_add_persistent_pipelines\n\nDatabase error code: 42P07\n\nDatabase error:\nERROR: relation "PipelineStage_order_idx" already exists\n\nDbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E42P07), message: "relation \\"PipelineStage_order_idx\\" already exists", detail: None, hint: None, position: None, where_: None, schema: None, table: None, column: None, datatype: None, constraint: None, file: Some("index.c"), line: Some(904), routine: Some("index_create") }\n\n	2026-10-26 10:37:01.13706+00	2026-10-26 10:36:20.079153+00	0
62faa50b-8860-49dc-9f7f-9e06fd395469	e20d6f58cf0f89cdfa97488a846a960ec477f2c41923ef2cf7aa348d5b7f6147	2026-10-21 08:17:18.169602+00	20261020140000_company_phone	\N	\N	2026-10-21 08:17:17.594786+00	1
fb37199b-1976-46e7-8977-b9d077d8afb3	965a5056bc3982aa91bb4bb36603130d9588ddce134214a2d8a185df7bdd597e	2026-10-22 07:34:08.688454+00	20261022120000_dynamic_segments	\N	\N	2026-10-22 07:34:07.932975+00	1
4b05eb62-52d0-4ae8-adca-0a1575ae23d3	1dce76ad53ffafd99d0eeffc7060bb39a30e4d8dbbde104e53001cfb658e0caa	2026-10-21 08:17:18.969715+00	20261020150000_contact_crm_fields	\N	\N	2026-10-21 08:17:18.376474+00	1
a6d39fd6-df8f-40ac-ab5e-c3728d073cb5	0b45eb19936eae852233df8ce8da1362ce014576f64a7892c43d07325625ea75	2026-10-22 04:09:35.003001+00	20261022040933_add_manufacturing_sort_fields	\N	\N	2026-10-22 04:09:34.454628+00	1
dc14d657-06a8-4e88-b668-3f874a003335	be5c2fb50c63f0c21e20261ba64220cda211311b64cff6913f7d251d18d4e8af	\N	20261022100000_manufacturing_sort_fields	A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 20261022100000_manufacturing_sort_fields\n\nDatabase error code: 42701\n\nDatabase error:\nERROR: column "customerType" of relation "Company" already exists\n\nDbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E42701), message: "column \\"customerType\\" of relation \\"Company\\" already exists", detail: None, hint: None, position: None, where_: None, schema: None, table: None, column: None, datatype: None, constraint: None, file: Some("tablecmds.c"), line: Some(7487), routine: Some("check_for_column_name_collision") }\n\n	2026-10-22 04:11:03.860392+00	2026-10-22 04:09:35.199145+00	0
bdfae945-4dad-48ef-b33b-104a0154fb14	c679bd3bba8af5961004609dc2dd38755f5de84c76ac1f7bbb6771657777a936	2026-10-26 03:58:13.3334+00	20261023100000_add_company_custom_fields	\N	\N	2026-10-26 03:58:12.711834+00	1
4b6b983d-ca7a-4bbe-8651-ec46ce487c9e	be5c2fb50c63f0c21e20261ba64220cda211311b64cff6913f7d251d18d4e8af	\N	20261022100000_manufacturing_sort_fields	A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve\n\nMigration name: 20261022100000_manufacturing_sort_fields\n\nDatabase error code: 42701\n\nDatabase error:\nERROR: column "customerType" of relation "Company" already exists\n\nDbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E42701), message: "column \\"customerType\\" of relation \\"Company\\" already exists", detail: None, hint: None, position: None, where_: None, schema: None, table: None, column: None, datatype: None, constraint: None, file: Some("tablecmds.c"), line: Some(7487), routine: Some("check_for_column_name_collision") }\n\n	2026-10-22 04:11:21.699041+00	2026-10-22 04:11:08.605183+00	0
30f1c4aa-e585-46de-8d4d-0814caeec015	5e3fa9b06bce5127dfd427b5d5438ff83d2b992a75e2938690ba04e25baee17c	2026-10-29 03:14:18.84478+00	20261028120000_add_meetings	\N	\N	2026-10-29 03:14:18.105825+00	1
fc2db544-ed10-49a3-a1ef-1c75d78836cd	20c96e9075079b014fcfff5e40fd7e92f8b13ab561a80ea65c5053941dca420d	2026-10-26 03:58:14.129999+00	20261024120000_add_contact_department_role	\N	\N	2026-10-26 03:58:13.575744+00	1
011f3389-b5ab-4ccd-a79a-8f80caa356fd	4c5838b8988a763847c419726a705888961aa6e437ac81b845b12fe1d32483cd	2026-10-26 10:37:06.489603+00	20261026130000_add_persistent_pipelines	\N	\N	2026-10-26 10:37:05.886622+00	1
824b7a5e-4c17-454d-93bc-6b50c1749cd4	b34ad924802057e5f4d0e2ac9cc05edb58826cc0ac947b4f2189d045d403a186	2026-10-26 03:58:33.349042+00	20261026100000_repair_company_columns	\N	\N	2026-10-26 03:58:32.754277+00	1
e7466c59-3ae7-4a56-9689-a3deb5ad8de3	fe22b42b1ff6ffd3e71ecdcabe87a1f2eef377c7e46e63ec400f66f7fc4fc351	2026-10-26 05:04:46.717654+00	20261026110000_add_idempotency_records	\N	\N	2026-10-26 05:04:46.040593+00	1
22d04e09-72b8-4e84-b933-9ec035c689fe	b98a546ec3eac86fcfe65a8039dbf748477518139b1f2fa2a389b3b53f9bac29	2026-10-26 05:16:14.369771+00	20261026120000_add_products	\N	\N	2026-10-26 05:16:13.83425+00	1
88324b7d-0480-448a-9f4c-c104f5685f3e	a453691efc42af2902b52bad0c85a01ce328afd2495da33210f3e44666872e20	2026-10-29 03:14:19.575978+00	20261029120000_add_company_owner_name	\N	\N	2026-10-29 03:14:19.061617+00	1
2ddc0182-caa0-4b08-84d7-be943f246398	76557bb847713db846b708eda2a62763d030c4f69fa57b635fe0a0cc76d62042	2026-11-05 06:58:00.233849+00	20261105120000_add_company_tasks	\N	\N	2026-11-05 06:57:59.611938+00	1
018c96ca-1893-4e7a-ac6a-3c1ebaf3125b	49100d8baf0b0d863f1ef42108526e9ab2489e8b5c014b3a075ca01bf39bf337	2026-10-31 10:42:56.199069+00	20261031120000_add_company_notes	\N	\N	2026-10-31 10:42:55.406808+00	1
2e459e20-85c4-42d5-a616-a62eff45f4dc	312891f89fe799d44ab280a1a39650578ad2a160b48f7d6969902ba4497ab28a	2026-11-06 06:59:45.433132+00	20261106120000_add_task_status	\N	\N	2026-11-06 06:59:44.771252+00	1
31efd678-38df-4f60-8947-8c17fc35d127	1dd9a5a7f5df44c81226486835bc699c1dcb9b3b85ec94ccb0e9b006906198bb	2026-11-16 10:58:22.55397+00	20261109120000_unique_contact_email_per_company	\N	\N	2026-11-16 10:58:21.909666+00	1
c361347c-940f-4348-8278-955ea6ac2d63	a810ee6398fa9b3e61b7e5e1e0fee700ed87eb2f9a4c69ab4280b62c72f941db	2026-11-16 10:58:23.377133+00	20261116120000_add_account_details	\N	\N	2026-11-16 10:58:22.7575+00	1
d786f484-bfb6-460d-b67b-3d3d8ed55323	c53ec69f2ad7f8e2528550aac6558fec1203ed8348072518c23d7f18345942fb	2026-11-17 06:15:30.645299+00	20261117120000_add_company_market_type	\N	\N	2026-11-17 06:15:30.021886+00	1
0c97041f-6467-40ea-ba8b-15a074f4f77d	d233b61165d649e3d024c786708cb61991be7e02f0466c228622cf87b94d6294	2026-11-17 06:15:31.463238+00	20261117130000_add_contact_form_fields	\N	\N	2026-11-17 06:15:30.845705+00	1
b4b12917-9552-451c-a2f5-f4e127da3c6f	2a1734bd9a5366497f1f26182c06cec54206738c2dfca24e65be43d8fd67163b	2026-11-17 06:55:22.336658+00	20261117140000_add_task_contact_relation	\N	\N	2026-11-17 06:55:21.685751+00	1
faef535b-fdef-4c29-af0f-fc4b80f330a6	e5d9fa2ed1e8488670b556af3d44008d91a62fc807ac2584bed5ddd7d48bffae	2026-11-17 08:34:02.617253+00	20261117150000_add_company_creator	\N	\N	2026-11-17 08:34:01.990412+00	1
6db952e6-feb1-4d75-bc47-bdc028eb2294	6c2706b85a59e790f8e1992df87d21fe8f91673a9509b9512c2e64d786666141	2026-11-23 07:15:56.052655+00	20261117120000_update_sales_pipeline_stages	\N	\N	2026-11-23 07:15:55.419915+00	1
c48f2bff-2e6e-4d8d-a2a8-571042ed807f	7a381351bf62f63d7a3c1cf176fba6d94aa88c9df48e797bbabfcfc7790542a4	2026-11-23 07:15:56.927294+00	20261123120000_add_account_number	\N	\N	2026-11-23 07:15:56.268427+00	1
7d3d69b1-77cb-4822-95f7-d2a9d10aa1fb	7a71b6327ab7f7b2d936212d5717d8f5ffe96158ac6c1687ab4384744c056a78	2026-12-08 10:05:46.565039+00	20261128120000_add_list_performance_indexes	\N	\N	2026-12-08 10:05:45.952963+00	1
f383fe4e-18df-4811-89c9-a82c089850b4	00bd1938d9924087489f321ade086d524a09f9a2c9f84288410d16487221162a	2026-12-08 10:05:47.346495+00	20261208120000_add_user_hierarchy	\N	\N	2026-12-08 10:05:46.786715+00	1
c3215369-47ab-495f-b927-658a16998655	b29b0696392963e739e7f1930fcf158b6c4fbb9c795c521b20e943c326c35651	2026-12-10 08:27:48.497841+00	20261210130000_add_meeting_reminders	\N	\N	2026-12-10 08:27:47.791614+00	1
3d35d1d5-6976-49f6-af4a-555bde034de0	fc9075894e5008bce71eb7b75551231b00dc44c588beaddef3dd2bcfd20517e6	2026-12-11 04:04:46.972012+00	20261211120000_add_account_board	\N	\N	2026-12-11 04:04:46.972012+00	1
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: realtime; Owner: supabase_admin
--

COPY realtime.schema_migrations (version, inserted_at) FROM stdin;
20211116024918	2026-10-21 06:47:18
20211116045059	2026-10-21 06:47:18
20211116050929	2026-10-21 06:47:18
20211116051442	2026-10-21 06:47:18
20211116212300	2026-10-21 06:47:18
20211116213355	2026-10-21 06:47:18
20211116213934	2026-10-21 06:47:18
20211116214523	2026-10-21 06:47:18
20211122062447	2026-10-21 06:47:18
20211124070109	2026-10-21 06:47:18
20211202204204	2026-10-21 06:47:18
20211202204605	2026-10-21 06:47:18
20211210212804	2026-10-21 06:47:18
20211228014915	2026-10-21 06:47:18
20220107221237	2026-10-21 06:47:18
20220228202821	2026-10-21 06:47:18
20220312004840	2026-10-21 06:47:18
20220603231003	2026-10-21 06:47:18
20220603232444	2026-10-21 06:47:18
20220615214548	2026-10-21 06:47:18
20220712093339	2026-10-21 06:47:18
20220908172859	2026-10-21 06:47:18
20220916233421	2026-10-21 06:47:18
20230119133233	2026-10-21 06:47:18
20230128025114	2026-10-21 06:47:18
20230128025212	2026-10-21 06:47:18
20230227211149	2026-10-21 06:47:18
20230228184745	2026-10-21 06:47:18
20230308225145	2026-10-21 06:47:18
20230328144023	2026-10-21 06:47:18
20231018144023	2026-10-21 06:47:18
20231204144023	2026-10-21 06:47:18
20231204144024	2026-10-21 06:47:18
20231204144025	2026-10-21 06:47:18
20240108234812	2026-10-21 06:47:18
20240109165339	2026-10-21 06:47:18
20240227174441	2026-10-21 06:47:18
20240311171622	2026-10-21 06:47:18
20240321100241	2026-10-21 06:47:18
20240401105812	2026-10-21 06:47:18
20240418121054	2026-10-21 06:47:18
20240523004032	2026-10-21 06:47:18
20240618124746	2026-10-21 06:47:18
20240801235015	2026-10-21 06:47:18
20240805133720	2026-10-21 06:47:18
20240827160934	2026-10-21 06:47:18
20240919163303	2026-10-21 06:47:18
20240919163305	2026-10-21 06:47:18
20241019105805	2026-10-21 06:47:18
20241030150047	2026-10-21 06:47:18
20241108114728	2026-10-21 06:47:18
20241121104152	2026-10-21 06:47:18
20241130184212	2026-10-21 06:47:18
20241220035512	2026-10-21 06:47:18
20241220123912	2026-10-21 06:47:18
20241224161212	2026-10-21 06:47:18
20250107150512	2026-10-21 06:47:18
20250110162412	2026-10-21 06:47:18
20250123174212	2026-10-21 06:47:18
20250128220012	2026-10-21 06:47:18
20250506224012	2026-10-21 06:47:18
20250523164012	2026-10-21 06:47:18
20250714121412	2026-10-21 06:47:18
20250905041441	2026-10-21 06:47:18
20251103001201	2026-10-21 06:47:18
20251120212548	2026-10-21 06:47:18
20251120215549	2026-10-21 06:47:18
20260218120000	2026-10-21 06:47:18
20260326120000	2026-10-21 06:47:18
20260514120000	2026-10-21 06:47:18
20260527120000	2026-10-21 06:47:18
20260528120000	2026-10-21 06:47:18
20260603120000	2026-10-21 06:47:18
20260605120000	2026-10-21 06:47:18
20260606110000	2026-10-21 06:47:18
20260616120000	2026-10-21 06:47:18
20260624120000	2026-10-21 06:47:18
20260626120000	2026-10-21 06:47:18
20260706120000	2026-10-21 06:47:18
20260707120000	2026-10-21 06:47:18
20260709120000	2026-10-21 06:47:18
20260714120000	2026-10-21 06:47:18
20260827120000	2026-10-21 06:47:18
20260914120000	2026-10-21 06:47:18
20260916120000	2026-10-21 06:47:18
20260922120000	2026-10-21 06:47:18
20260925120000	2026-10-21 06:47:18
20260928120000	2026-10-21 06:47:18
20261002120000	2026-10-21 06:47:18
20261008120000	2026-10-21 06:47:18
20261009120000	2026-10-21 06:47:18
20261007120000	2026-11-09 08:12:23
20261022120000	2026-11-09 08:12:23
20261027120000	2026-11-09 08:12:23
20261029120000	2026-11-09 08:12:23
20261103130000	2026-11-09 08:12:23
20261111120000	2026-11-17 08:32:57
20261107120000	2026-12-05 09:37:15
\.


--
-- Data for Name: subscription; Type: TABLE DATA; Schema: realtime; Owner: supabase_realtime_admin
--

COPY realtime.subscription (id, subscription_id, entity, filters, claims, created_at, action_filter, selected_columns) FROM stdin;
\.


--
-- Data for Name: bucket_lifecycle_states; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.bucket_lifecycle_states (bucket_id, generation, next_run_at, claim_id, claim_until, continuation, last_started_at, last_completed_at, last_success_at, last_result, failure_count, last_error, updated_at) FROM stdin;
\.


--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.buckets (id, name, owner, created_at, updated_at, public, avif_autodetection, file_size_limit, allowed_mime_types, owner_id, type, versioning_status, lifecycle_configuration, lifecycle_configuration_generation) FROM stdin;
\.


--
-- Data for Name: buckets_analytics; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.buckets_analytics (name, type, format, created_at, updated_at, id, deleted_at) FROM stdin;
\.


--
-- Data for Name: buckets_vectors; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.buckets_vectors (id, type, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: lifecycle_abandoned_artifacts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.lifecycle_abandoned_artifacts (bucket_id, key, name, version, attempted_at) FROM stdin;
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.migrations (id, name, hash, executed_at) FROM stdin;
0	create-migrations-table	e18db593bcde2aca2a408c4d1100f6abba2195df	2026-10-21 06:47:18.002536
1	initialmigration	6ab16121fbaa08bbd11b712d05f358f9b555d777	2026-10-21 06:47:18.041701
3	pathtoken-column	2cb1b0004b817b29d5b0a971af16bafeede4b70d	2026-10-21 06:47:18.089123
4	add-migrations-rls	427c5b63fe1c5937495d9c635c263ee7a5905058	2026-10-21 06:47:18.148966
5	add-size-functions	79e081a1455b63666c1294a440f8ad4b1e6a7f84	2026-10-21 06:47:18.157074
6	change-column-name-in-get-size	ded78e2f1b5d7e616117897e6443a925965b30d2	2026-10-21 06:47:18.166708
7	add-rls-to-buckets	e7e7f86adbc51049f341dfe8d30256c1abca17aa	2026-10-21 06:47:18.185623
8	add-public-to-buckets	fd670db39ed65f9d08b01db09d6202503ca2bab3	2026-10-21 06:47:18.200154
9	fix-search-function	af597a1b590c70519b464a4ab3be54490712796b	2026-10-21 06:47:18.213163
10	search-files-search-function	b595f05e92f7e91211af1bbfe9c6a13bb3391e16	2026-10-21 06:47:18.223926
11	add-trigger-to-auto-update-updated_at-column	7425bdb14366d1739fa8a18c83100636d74dcaa2	2026-10-21 06:47:18.233238
12	add-automatic-avif-detection-flag	8e92e1266eb29518b6a4c5313ab8f29dd0d08df9	2026-10-21 06:47:18.24258
13	add-bucket-custom-limits	cce962054138135cd9a8c4bcd531598684b25e7d	2026-10-21 06:47:18.249542
14	use-bytes-for-max-size	941c41b346f9802b411f06f30e972ad4744dad27	2026-10-21 06:47:18.258452
15	add-can-insert-object-function	934146bc38ead475f4ef4b555c524ee5d66799e5	2026-10-21 06:47:18.299861
16	add-version	76debf38d3fd07dcfc747ca49096457d95b1221b	2026-10-21 06:47:18.308281
17	drop-owner-foreign-key	f1cbb288f1b7a4c1eb8c38504b80ae2a0153d101	2026-10-21 06:47:18.319998
18	add_owner_id_column_deprecate_owner	e7a511b379110b08e2f214be852c35414749fe66	2026-10-21 06:47:18.326259
19	alter-default-value-objects-id	02e5e22a78626187e00d173dc45f58fa66a4f043	2026-10-21 06:47:18.334121
20	list-objects-with-delimiter	cd694ae708e51ba82bf012bba00caf4f3b6393b7	2026-10-21 06:47:18.344704
21	s3-multipart-uploads	8c804d4a566c40cd1e4cc5b3725a664a9303657f	2026-10-21 06:47:18.353561
22	s3-multipart-uploads-big-ints	9737dc258d2397953c9953d9b86920b8be0cdb73	2026-10-21 06:47:18.371027
23	optimize-search-function	9d7e604cddc4b56a5422dc68c9313f4a1b6f132c	2026-10-21 06:47:18.389242
24	operation-function	8312e37c2bf9e76bbe841aa5fda889206d2bf8aa	2026-10-21 06:47:18.394673
25	custom-metadata	d974c6057c3db1c1f847afa0e291e6165693b990	2026-10-21 06:47:18.400036
26	objects-prefixes	215cabcb7f78121892a5a2037a09fedf9a1ae322	2026-10-21 06:47:18.406757
27	search-v2	859ba38092ac96eb3964d83bf53ccc0b141663a6	2026-10-21 06:47:18.411192
28	object-bucket-name-sorting	c73a2b5b5d4041e39705814fd3a1b95502d38ce4	2026-10-21 06:47:18.415607
29	create-prefixes	ad2c1207f76703d11a9f9007f821620017a66c21	2026-10-21 06:47:18.419923
30	update-object-levels	2be814ff05c8252fdfdc7cfb4b7f5c7e17f0bed6	2026-10-21 06:47:18.424326
31	objects-level-index	b40367c14c3440ec75f19bbce2d71e914ddd3da0	2026-10-21 06:47:18.429172
32	backward-compatible-index-on-objects	e0c37182b0f7aee3efd823298fb3c76f1042c0f7	2026-10-21 06:47:18.433717
33	backward-compatible-index-on-prefixes	b480e99ed951e0900f033ec4eb34b5bdcb4e3d49	2026-10-21 06:47:18.438253
34	optimize-search-function-v1	ca80a3dc7bfef894df17108785ce29a7fc8ee456	2026-10-21 06:47:18.442766
35	add-insert-trigger-prefixes	458fe0ffd07ec53f5e3ce9df51bfdf4861929ccc	2026-10-21 06:47:18.447174
36	optimise-existing-functions	6ae5fca6af5c55abe95369cd4f93985d1814ca8f	2026-10-21 06:47:18.451706
37	add-bucket-name-length-trigger	3944135b4e3e8b22d6d4cbb568fe3b0b51df15c1	2026-10-21 06:47:18.456152
38	iceberg-catalog-flag-on-buckets	02716b81ceec9705aed84aa1501657095b32e5c5	2026-10-21 06:47:18.462335
39	add-search-v2-sort-support	6706c5f2928846abee18461279799ad12b279b78	2026-10-21 06:47:18.474223
40	fix-prefix-race-conditions-optimized	7ad69982ae2d372b21f48fc4829ae9752c518f6b	2026-10-21 06:47:18.478576
41	add-object-level-update-trigger	07fcf1a22165849b7a029deed059ffcde08d1ae0	2026-10-21 06:47:18.483279
42	rollback-prefix-triggers	771479077764adc09e2ea2043eb627503c034cd4	2026-10-21 06:47:18.48819
43	fix-object-level	84b35d6caca9d937478ad8a797491f38b8c2979f	2026-10-21 06:47:18.4935
44	vector-bucket-type	99c20c0ffd52bb1ff1f32fb992f3b351e3ef8fb3	2026-10-21 06:47:18.497854
45	vector-buckets	049e27196d77a7cb76497a85afae669d8b230953	2026-10-21 06:47:18.503087
46	buckets-objects-grants	fedeb96d60fefd8e02ab3ded9fbde05632f84aed	2026-10-21 06:47:18.515994
47	iceberg-table-metadata	649df56855c24d8b36dd4cc1aeb8251aa9ad42c2	2026-10-21 06:47:18.521463
48	iceberg-catalog-ids	e0e8b460c609b9999ccd0df9ad14294613eed939	2026-10-21 06:47:18.525922
49	buckets-objects-grants-postgres	072b1195d0d5a2f888af6b2302a1938dd94b8b3d	2026-10-21 06:47:18.544868
50	search-v2-optimised	6323ac4f850aa14e7387eb32102869578b5bd478	2026-10-21 06:47:18.550527
51	index-backward-compatible-search	2ee395d433f76e38bcd3856debaf6e0e5b674011	2026-10-21 06:47:18.640865
52	drop-not-used-indexes-and-functions	5cc44c8696749ac11dd0dc37f2a3802075f3a171	2026-10-21 06:47:18.643214
53	drop-index-lower-name	d0cb18777d9e2a98ebe0bc5cc7a42e57ebe41854	2026-10-21 06:47:18.656207
54	drop-index-object-level	6289e048b1472da17c31a7eba1ded625a6457e67	2026-10-21 06:47:18.659365
55	prevent-direct-deletes	262a4798d5e0f2e7c8970232e03ce8be695d5819	2026-10-21 06:47:18.661345
56	fix-optimized-search-function	b823ed1e418101032fa01374edc9a436e54e3ed4	2026-10-21 06:47:18.667441
57	s3-multipart-uploads-metadata	f127886e00d1b374fadbc7c6b31e09336aad5287	2026-10-21 06:47:18.673527
58	operation-ergonomics	00ca5d483b3fe0d522133d9002ccc5df98365120	2026-10-21 06:47:18.67927
59	drop-unused-functions	38456f13e39691c2bbb4b5151d0d1cdbabd4a8c4	2026-10-21 06:47:18.685286
60	optimize-existing-functions-again	db35e1c91a9201e59f4fef8d972c2f277d68b157	2026-10-21 06:47:18.690532
61	mark-filename-immutable	fe0096517ae9d60aaec1d110172ba9036dc66bb7	2026-10-21 06:47:18.695777
63	fix-search-name-relative-to-prefix	c7485e417624f795ce8bb2da21927f48e088904d	2026-10-21 06:47:18.707919
64	fix-search-by-timestamp-sqli	0af424ecd388a39bb1645184b222185a12149675	2026-10-21 06:47:18.714088
65	objects-key-version-index	da319c4b89ba800ce795d1b699f3a70675138058	2026-10-21 06:47:18.730229
66	objects-current-version-index	191466c93aa2c46a00e36505577c5fcab8d7cb4b	2026-10-21 06:47:18.739826
67	objects-null-version-index	15bfe8c35b66642b6c78ba60060fa8793bd2207a	2026-10-21 06:47:18.74901
68	bucket-lifecycle-configuration	3c08f6f889922f399519722a932b51007c11bebc	2026-10-21 06:47:18.751157
69	validate-bucket-lifecycle-constraints	4febacaaaa0e61e2b783bef081fe03a287e65eb3	2026-10-21 06:47:18.761325
70	list-objects-with-versions	5c17c3777616cd8d7b18b82835525fa3205af57b	2026-10-21 06:47:18.767243
71	objects-delete-marker-index	6d14858e66c66f8d6accf8a2630aefd1527fddba	2026-10-21 06:47:18.793053
72	drop-bucketid-objname-index	302beb09e1b469d7d4db19566f2389d280b64aa3	2026-10-21 06:47:18.79988
2	storage-schema	cdc19a79b298ce37cc730487821a1a7b06b98105	2026-10-21 06:47:18.047479
73	revoke-grants-to-unused-operations	ba9244051be09f22f714fc0170a2539f8b5f0e68	2026-10-21 06:47:18.801965
62	object-versioning-core	c6567e688f8c4a76887e7c1b117b2d58f4feccba	2026-10-21 06:47:18.700636
74	unlock-object-versioning	dacb58ecb37678de855505b3e1c5aec0d5df7894	2026-11-09 08:12:28.340512
75	enforce-bucket-lifecycle-update-role	8454a556116c985db857d3b99de94a31a68ad273	2026-11-09 08:12:28.363269
76	noncurrent-lifecycle	052cbe11956fd14b85861fc19537c0303b73010e	2026-11-09 08:12:28.369786
77	noncurrent-lifecycle-archived-order-index	d68b03438a987aa1324a0fca68f7078cb2ffb849	2026-11-09 08:12:28.411004
78	noncurrent-lifecycle-archived-due-index	c82ba0e577ec5c3496b1077ff385ce4645497698	2026-11-09 08:12:28.73451
79	lifecycle-writer-coordination	3b38458424d2099e6b2e3cb4233590060f527fe1	2026-11-09 08:12:28.737724
80	revoke-extra-lifecycle-postgres-grants	18cfbf5c5b356469e1e95f3aa1b59ba111d82a06	2026-11-17 08:33:02.862055
81	s3-multipart-uploads-parts-index	ffc7c8ec576435de8231e5d2f5b3f76679fde502	2026-12-05 09:37:21.158917
\.


--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.objects (id, bucket_id, name, owner, created_at, updated_at, last_accessed_at, metadata, version, owner_id, user_metadata, archived_at, is_delete_marker, is_versioned) FROM stdin;
\.


--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.s3_multipart_uploads (id, in_progress_size, upload_signature, bucket_id, key, version, owner_id, created_at, user_metadata, metadata) FROM stdin;
\.


--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.s3_multipart_uploads_parts (id, upload_id, size, part_number, bucket_id, key, etag, owner_id, version, created_at) FROM stdin;
\.


--
-- Data for Name: vector_indexes; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

COPY storage.vector_indexes (id, name, bucket_id, data_type, dimension, distance_metric, metadata_configuration, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: secrets; Type: TABLE DATA; Schema: vault; Owner: supabase_admin
--

COPY vault.secrets (id, name, description, secret, key_id, nonce, created_at, updated_at) FROM stdin;
\.


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: supabase_auth_admin
--

SELECT pg_catalog.setval('auth.refresh_tokens_id_seq', 1, false);


--
-- Name: Company_accountNumber_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Company_accountNumber_seq"', 11, true);


--
-- Name: subscription_id_seq; Type: SEQUENCE SET; Schema: realtime; Owner: supabase_realtime_admin
--

SELECT pg_catalog.setval('realtime.subscription_id_seq', 1, false);


--
-- Name: mfa_amr_claims amr_id_pk; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT amr_id_pk PRIMARY KEY (id);


--
-- Name: audit_log_entries audit_log_entries_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.audit_log_entries
    ADD CONSTRAINT audit_log_entries_pkey PRIMARY KEY (id);


--
-- Name: custom_oauth_providers custom_oauth_providers_identifier_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.custom_oauth_providers
    ADD CONSTRAINT custom_oauth_providers_identifier_key UNIQUE (identifier);


--
-- Name: custom_oauth_providers custom_oauth_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.custom_oauth_providers
    ADD CONSTRAINT custom_oauth_providers_pkey PRIMARY KEY (id);


--
-- Name: flow_state flow_state_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.flow_state
    ADD CONSTRAINT flow_state_pkey PRIMARY KEY (id);


--
-- Name: identities identities_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_pkey PRIMARY KEY (id);


--
-- Name: identities identities_provider_id_provider_unique; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_provider_id_provider_unique UNIQUE (provider_id, provider);


--
-- Name: instances instances_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.instances
    ADD CONSTRAINT instances_pkey PRIMARY KEY (id);


--
-- Name: mfa_amr_claims mfa_amr_claims_session_id_authentication_method_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT mfa_amr_claims_session_id_authentication_method_pkey UNIQUE (session_id, authentication_method);


--
-- Name: mfa_challenges mfa_challenges_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_challenges
    ADD CONSTRAINT mfa_challenges_pkey PRIMARY KEY (id);


--
-- Name: mfa_factors mfa_factors_last_challenged_at_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_last_challenged_at_key UNIQUE (last_challenged_at);


--
-- Name: mfa_factors mfa_factors_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_pkey PRIMARY KEY (id);


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_mfa_factor_id_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_mfa_factor_id_key UNIQUE (mfa_factor_id);


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_pkey PRIMARY KEY (id);


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_user_id_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_user_id_key UNIQUE (user_id);


--
-- Name: mfa_recovery_codes mfa_recovery_codes_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_codes
    ADD CONSTRAINT mfa_recovery_codes_pkey PRIMARY KEY (id);


--
-- Name: oauth_authorizations oauth_authorizations_authorization_code_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_authorization_code_key UNIQUE (authorization_code);


--
-- Name: oauth_authorizations oauth_authorizations_authorization_id_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_authorization_id_key UNIQUE (authorization_id);


--
-- Name: oauth_authorizations oauth_authorizations_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_pkey PRIMARY KEY (id);


--
-- Name: oauth_client_states oauth_client_states_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_client_states
    ADD CONSTRAINT oauth_client_states_pkey PRIMARY KEY (id);


--
-- Name: oauth_clients oauth_clients_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_clients
    ADD CONSTRAINT oauth_clients_pkey PRIMARY KEY (id);


--
-- Name: oauth_consents oauth_consents_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_pkey PRIMARY KEY (id);


--
-- Name: oauth_consents oauth_consents_user_client_unique; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_user_client_unique UNIQUE (user_id, client_id);


--
-- Name: one_time_tokens one_time_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.one_time_tokens
    ADD CONSTRAINT one_time_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_token_unique; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_token_unique UNIQUE (token);


--
-- Name: saml_providers saml_providers_entity_id_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_entity_id_key UNIQUE (entity_id);


--
-- Name: saml_providers saml_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_pkey PRIMARY KEY (id);


--
-- Name: saml_relay_states saml_relay_states_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: scim_tokens scim_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.scim_tokens
    ADD CONSTRAINT scim_tokens_pkey PRIMARY KEY (id);


--
-- Name: scim_users scim_users_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.scim_users
    ADD CONSTRAINT scim_users_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: sso_domains sso_domains_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sso_domains
    ADD CONSTRAINT sso_domains_pkey PRIMARY KEY (id);


--
-- Name: sso_providers sso_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sso_providers
    ADD CONSTRAINT sso_providers_pkey PRIMARY KEY (id);


--
-- Name: users users_phone_key; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_phone_key UNIQUE (phone);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: webauthn_challenges webauthn_challenges_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.webauthn_challenges
    ADD CONSTRAINT webauthn_challenges_pkey PRIMARY KEY (id);


--
-- Name: webauthn_credentials webauthn_credentials_pkey; Type: CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.webauthn_credentials
    ADD CONSTRAINT webauthn_credentials_pkey PRIMARY KEY (id);


--
-- Name: AccountBoardColumn AccountBoardColumn_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AccountBoardColumn"
    ADD CONSTRAINT "AccountBoardColumn_pkey" PRIMARY KEY (id);


--
-- Name: AccountBoardPlacement AccountBoardPlacement_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AccountBoardPlacement"
    ADD CONSTRAINT "AccountBoardPlacement_pkey" PRIMARY KEY (id);


--
-- Name: Activity Activity_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Activity"
    ADD CONSTRAINT "Activity_pkey" PRIMARY KEY (id);


--
-- Name: AuditLog AuditLog_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AuditLog"
    ADD CONSTRAINT "AuditLog_pkey" PRIMARY KEY (id);


--
-- Name: Company Company_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Company"
    ADD CONSTRAINT "Company_pkey" PRIMARY KEY (id);


--
-- Name: Contact Contact_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Contact"
    ADD CONSTRAINT "Contact_pkey" PRIMARY KEY (id);


--
-- Name: Deal Deal_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Deal"
    ADD CONSTRAINT "Deal_pkey" PRIMARY KEY (id);


--
-- Name: Dealer Dealer_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Dealer"
    ADD CONSTRAINT "Dealer_pkey" PRIMARY KEY (id);


--
-- Name: FileAsset FileAsset_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FileAsset"
    ADD CONSTRAINT "FileAsset_pkey" PRIMARY KEY (id);


--
-- Name: FollowUp FollowUp_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FollowUp"
    ADD CONSTRAINT "FollowUp_pkey" PRIMARY KEY (id);


--
-- Name: IdempotencyRecord IdempotencyRecord_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."IdempotencyRecord"
    ADD CONSTRAINT "IdempotencyRecord_pkey" PRIMARY KEY (id);


--
-- Name: Integration Integration_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Integration"
    ADD CONSTRAINT "Integration_pkey" PRIMARY KEY (id);


--
-- Name: Lead Lead_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Lead"
    ADD CONSTRAINT "Lead_pkey" PRIMARY KEY (id);


--
-- Name: MeetingReminder MeetingReminder_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MeetingReminder"
    ADD CONSTRAINT "MeetingReminder_pkey" PRIMARY KEY (id);


--
-- Name: Meeting Meeting_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Meeting"
    ADD CONSTRAINT "Meeting_pkey" PRIMARY KEY (id);


--
-- Name: NoteActivity NoteActivity_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NoteActivity"
    ADD CONSTRAINT "NoteActivity_pkey" PRIMARY KEY (id);


--
-- Name: Note Note_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Note"
    ADD CONSTRAINT "Note_pkey" PRIMARY KEY (id);


--
-- Name: Permission Permission_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Permission"
    ADD CONSTRAINT "Permission_pkey" PRIMARY KEY (id);


--
-- Name: PipelineStage PipelineStage_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PipelineStage"
    ADD CONSTRAINT "PipelineStage_pkey" PRIMARY KEY (id);


--
-- Name: Pipeline Pipeline_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Pipeline"
    ADD CONSTRAINT "Pipeline_pkey" PRIMARY KEY (id);


--
-- Name: ProductVariant ProductVariant_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProductVariant"
    ADD CONSTRAINT "ProductVariant_pkey" PRIMARY KEY (id);


--
-- Name: Product Product_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Product"
    ADD CONSTRAINT "Product_pkey" PRIMARY KEY (id);


--
-- Name: Report Report_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Report"
    ADD CONSTRAINT "Report_pkey" PRIMARY KEY (id);


--
-- Name: RolePermission RolePermission_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."RolePermission"
    ADD CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("roleId", "permissionId");


--
-- Name: Role Role_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Role"
    ADD CONSTRAINT "Role_pkey" PRIMARY KEY (id);


--
-- Name: Segment Segment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Segment"
    ADD CONSTRAINT "Segment_pkey" PRIMARY KEY (id);


--
-- Name: Setting Setting_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Setting"
    ADD CONSTRAINT "Setting_pkey" PRIMARY KEY (id);


--
-- Name: Task Task_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Task"
    ADD CONSTRAINT "Task_pkey" PRIMARY KEY (id);


--
-- Name: UserRole UserRole_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserRole"
    ADD CONSTRAINT "UserRole_pkey" PRIMARY KEY ("userId", "roleId");


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: Visit Visit_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Visit"
    ADD CONSTRAINT "Visit_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: messages messages_payload_exclusive; Type: CHECK CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE realtime.messages
    ADD CONSTRAINT messages_payload_exclusive CHECK (((payload IS NULL) OR (binary_payload IS NULL))) NOT VALID;


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: subscription pk_subscription; Type: CONSTRAINT; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE ONLY realtime.subscription
    ADD CONSTRAINT pk_subscription PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: realtime; Owner: supabase_admin
--

ALTER TABLE ONLY realtime.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: bucket_lifecycle_states bucket_lifecycle_states_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.bucket_lifecycle_states
    ADD CONSTRAINT bucket_lifecycle_states_pkey PRIMARY KEY (bucket_id);


--
-- Name: buckets_analytics buckets_analytics_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.buckets_analytics
    ADD CONSTRAINT buckets_analytics_pkey PRIMARY KEY (id);


--
-- Name: buckets buckets_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.buckets
    ADD CONSTRAINT buckets_pkey PRIMARY KEY (id);


--
-- Name: buckets_vectors buckets_vectors_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.buckets_vectors
    ADD CONSTRAINT buckets_vectors_pkey PRIMARY KEY (id);


--
-- Name: lifecycle_abandoned_artifacts lifecycle_abandoned_artifacts_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.lifecycle_abandoned_artifacts
    ADD CONSTRAINT lifecycle_abandoned_artifacts_pkey PRIMARY KEY (bucket_id, key);


--
-- Name: migrations migrations_name_key; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.migrations
    ADD CONSTRAINT migrations_name_key UNIQUE (name);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: objects objects_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.objects
    ADD CONSTRAINT objects_pkey PRIMARY KEY (id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_pkey PRIMARY KEY (id);


--
-- Name: s3_multipart_uploads s3_multipart_uploads_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.s3_multipart_uploads
    ADD CONSTRAINT s3_multipart_uploads_pkey PRIMARY KEY (id);


--
-- Name: vector_indexes vector_indexes_pkey; Type: CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.vector_indexes
    ADD CONSTRAINT vector_indexes_pkey PRIMARY KEY (id);


--
-- Name: audit_logs_instance_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX audit_logs_instance_id_idx ON auth.audit_log_entries USING btree (instance_id);


--
-- Name: confirmation_token_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX confirmation_token_idx ON auth.users USING btree (confirmation_token) WHERE ((confirmation_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: custom_oauth_providers_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX custom_oauth_providers_created_at_idx ON auth.custom_oauth_providers USING btree (created_at);


--
-- Name: custom_oauth_providers_enabled_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX custom_oauth_providers_enabled_idx ON auth.custom_oauth_providers USING btree (enabled);


--
-- Name: custom_oauth_providers_identifier_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX custom_oauth_providers_identifier_idx ON auth.custom_oauth_providers USING btree (identifier);


--
-- Name: custom_oauth_providers_provider_type_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX custom_oauth_providers_provider_type_idx ON auth.custom_oauth_providers USING btree (provider_type);


--
-- Name: email_change_token_current_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX email_change_token_current_idx ON auth.users USING btree (email_change_token_current) WHERE ((email_change_token_current)::text !~ '^[0-9 ]*$'::text);


--
-- Name: email_change_token_new_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX email_change_token_new_idx ON auth.users USING btree (email_change_token_new) WHERE ((email_change_token_new)::text !~ '^[0-9 ]*$'::text);


--
-- Name: factor_id_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX factor_id_created_at_idx ON auth.mfa_factors USING btree (user_id, created_at);


--
-- Name: flow_state_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX flow_state_created_at_idx ON auth.flow_state USING btree (created_at DESC);


--
-- Name: identities_email_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX identities_email_idx ON auth.identities USING btree (email text_pattern_ops);


--
-- Name: INDEX identities_email_idx; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON INDEX auth.identities_email_idx IS 'Auth: Ensures indexed queries on the email column';


--
-- Name: identities_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX identities_user_id_idx ON auth.identities USING btree (user_id);


--
-- Name: idx_auth_code; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX idx_auth_code ON auth.flow_state USING btree (auth_code);


--
-- Name: idx_oauth_client_states_created_at; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX idx_oauth_client_states_created_at ON auth.oauth_client_states USING btree (created_at);


--
-- Name: idx_user_id_auth_method; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX idx_user_id_auth_method ON auth.flow_state USING btree (user_id, authentication_method);


--
-- Name: idx_users_created_at_desc; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX idx_users_created_at_desc ON auth.users USING btree (created_at DESC);


--
-- Name: idx_users_email; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX idx_users_email ON auth.users USING btree (email);


--
-- Name: idx_users_last_sign_in_at_desc; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX idx_users_last_sign_in_at_desc ON auth.users USING btree (last_sign_in_at DESC);


--
-- Name: idx_users_name; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX idx_users_name ON auth.users USING btree (((raw_user_meta_data ->> 'name'::text))) WHERE ((raw_user_meta_data ->> 'name'::text) IS NOT NULL);


--
-- Name: mfa_challenge_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX mfa_challenge_created_at_idx ON auth.mfa_challenges USING btree (created_at DESC);


--
-- Name: mfa_factors_user_friendly_name_unique; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX mfa_factors_user_friendly_name_unique ON auth.mfa_factors USING btree (friendly_name, user_id) WHERE (TRIM(BOTH FROM friendly_name) <> ''::text);


--
-- Name: mfa_factors_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX mfa_factors_user_id_idx ON auth.mfa_factors USING btree (user_id);


--
-- Name: mfa_recovery_codes_set_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX mfa_recovery_codes_set_id_idx ON auth.mfa_recovery_codes USING btree (mfa_recovery_code_set_id);


--
-- Name: oauth_auth_pending_exp_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX oauth_auth_pending_exp_idx ON auth.oauth_authorizations USING btree (expires_at) WHERE (status = 'pending'::auth.oauth_authorization_status);


--
-- Name: oauth_clients_deleted_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX oauth_clients_deleted_at_idx ON auth.oauth_clients USING btree (deleted_at);


--
-- Name: oauth_consents_active_client_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX oauth_consents_active_client_idx ON auth.oauth_consents USING btree (client_id) WHERE (revoked_at IS NULL);


--
-- Name: oauth_consents_active_user_client_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX oauth_consents_active_user_client_idx ON auth.oauth_consents USING btree (user_id, client_id) WHERE (revoked_at IS NULL);


--
-- Name: oauth_consents_user_order_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX oauth_consents_user_order_idx ON auth.oauth_consents USING btree (user_id, granted_at DESC);


--
-- Name: one_time_tokens_link_token_hash_hash_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX one_time_tokens_link_token_hash_hash_idx ON auth.one_time_tokens USING hash (link_token_hash);


--
-- Name: one_time_tokens_relates_to_hash_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX one_time_tokens_relates_to_hash_idx ON auth.one_time_tokens USING hash (relates_to);


--
-- Name: one_time_tokens_token_hash_hash_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX one_time_tokens_token_hash_hash_idx ON auth.one_time_tokens USING hash (token_hash);


--
-- Name: one_time_tokens_user_id_token_type_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX one_time_tokens_user_id_token_type_key ON auth.one_time_tokens USING btree (user_id, token_type);


--
-- Name: reauthentication_token_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX reauthentication_token_idx ON auth.users USING btree (reauthentication_token) WHERE ((reauthentication_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: recovery_token_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX recovery_token_idx ON auth.users USING btree (recovery_token) WHERE ((recovery_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: refresh_tokens_instance_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX refresh_tokens_instance_id_idx ON auth.refresh_tokens USING btree (instance_id);


--
-- Name: refresh_tokens_instance_id_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX refresh_tokens_instance_id_user_id_idx ON auth.refresh_tokens USING btree (instance_id, user_id);


--
-- Name: refresh_tokens_parent_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX refresh_tokens_parent_idx ON auth.refresh_tokens USING btree (parent);


--
-- Name: refresh_tokens_session_id_revoked_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX refresh_tokens_session_id_revoked_idx ON auth.refresh_tokens USING btree (session_id, revoked);


--
-- Name: refresh_tokens_updated_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX refresh_tokens_updated_at_idx ON auth.refresh_tokens USING btree (updated_at DESC);


--
-- Name: saml_providers_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX saml_providers_sso_provider_id_idx ON auth.saml_providers USING btree (sso_provider_id);


--
-- Name: saml_relay_states_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX saml_relay_states_created_at_idx ON auth.saml_relay_states USING btree (created_at DESC);


--
-- Name: saml_relay_states_for_email_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX saml_relay_states_for_email_idx ON auth.saml_relay_states USING btree (for_email);


--
-- Name: saml_relay_states_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX saml_relay_states_sso_provider_id_idx ON auth.saml_relay_states USING btree (sso_provider_id);


--
-- Name: scim_tokens_expires_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_tokens_expires_at_idx ON auth.scim_tokens USING btree (expires_at);


--
-- Name: scim_tokens_revoked_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_tokens_revoked_at_idx ON auth.scim_tokens USING btree (revoked_at);


--
-- Name: scim_tokens_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_tokens_sso_provider_id_idx ON auth.scim_tokens USING btree (sso_provider_id);


--
-- Name: scim_tokens_token_hash_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX scim_tokens_token_hash_key ON auth.scim_tokens USING btree (token_hash);


--
-- Name: scim_users_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_created_at_idx ON auth.scim_users USING btree (sso_provider_id, created_at, id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_deleted_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_deleted_at_idx ON auth.scim_users USING btree (deleted_at);


--
-- Name: scim_users_external_id_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX scim_users_external_id_key ON auth.scim_users USING btree (sso_provider_id, external_id) WHERE ((external_id IS NOT NULL) AND (deleted_at IS NULL));


--
-- Name: scim_users_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_id_idx ON auth.scim_users USING btree (sso_provider_id, id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_sso_provider_id_idx ON auth.scim_users USING btree (sso_provider_id);


--
-- Name: scim_users_updated_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_updated_at_idx ON auth.scim_users USING btree (sso_provider_id, updated_at, id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_user_id_idx ON auth.scim_users USING btree (user_id);


--
-- Name: scim_users_user_name_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX scim_users_user_name_idx ON auth.scim_users USING btree (sso_provider_id, user_name COLLATE "C", id) WHERE (deleted_at IS NULL);


--
-- Name: scim_users_user_name_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX scim_users_user_name_key ON auth.scim_users USING btree (sso_provider_id, user_name) WHERE (deleted_at IS NULL);


--
-- Name: sessions_not_after_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX sessions_not_after_idx ON auth.sessions USING btree (not_after DESC);


--
-- Name: sessions_oauth_client_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX sessions_oauth_client_id_idx ON auth.sessions USING btree (oauth_client_id);


--
-- Name: sessions_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX sessions_user_id_idx ON auth.sessions USING btree (user_id);


--
-- Name: sso_domains_domain_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX sso_domains_domain_idx ON auth.sso_domains USING btree (lower(domain));


--
-- Name: sso_domains_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX sso_domains_sso_provider_id_idx ON auth.sso_domains USING btree (sso_provider_id);


--
-- Name: sso_providers_resource_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX sso_providers_resource_id_idx ON auth.sso_providers USING btree (lower(resource_id));


--
-- Name: sso_providers_resource_id_pattern_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX sso_providers_resource_id_pattern_idx ON auth.sso_providers USING btree (resource_id text_pattern_ops);


--
-- Name: unique_phone_factor_per_user; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX unique_phone_factor_per_user ON auth.mfa_factors USING btree (user_id, phone);


--
-- Name: user_id_created_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX user_id_created_at_idx ON auth.sessions USING btree (user_id, created_at);


--
-- Name: users_email_partial_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX users_email_partial_key ON auth.users USING btree (email) WHERE (is_sso_user = false);


--
-- Name: INDEX users_email_partial_key; Type: COMMENT; Schema: auth; Owner: supabase_auth_admin
--

COMMENT ON INDEX auth.users_email_partial_key IS 'Auth: A partial unique index that applies only when is_sso_user is false';


--
-- Name: users_instance_id_email_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX users_instance_id_email_idx ON auth.users USING btree (instance_id, lower((email)::text));


--
-- Name: users_instance_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX users_instance_id_idx ON auth.users USING btree (instance_id);


--
-- Name: users_is_anonymous_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX users_is_anonymous_idx ON auth.users USING btree (is_anonymous);


--
-- Name: webauthn_challenges_expires_at_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX webauthn_challenges_expires_at_idx ON auth.webauthn_challenges USING btree (expires_at);


--
-- Name: webauthn_challenges_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX webauthn_challenges_user_id_idx ON auth.webauthn_challenges USING btree (user_id);


--
-- Name: webauthn_credentials_credential_id_key; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE UNIQUE INDEX webauthn_credentials_credential_id_key ON auth.webauthn_credentials USING btree (credential_id);


--
-- Name: webauthn_credentials_user_id_idx; Type: INDEX; Schema: auth; Owner: supabase_auth_admin
--

CREATE INDEX webauthn_credentials_user_id_idx ON auth.webauthn_credentials USING btree (user_id);


--
-- Name: AccountBoardColumn_ownerId_normalizedName_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "AccountBoardColumn_ownerId_normalizedName_key" ON public."AccountBoardColumn" USING btree ("ownerId", "normalizedName");


--
-- Name: AccountBoardPlacement_columnId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "AccountBoardPlacement_columnId_idx" ON public."AccountBoardPlacement" USING btree ("columnId");


--
-- Name: AccountBoardPlacement_ownerId_companyId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "AccountBoardPlacement_ownerId_companyId_key" ON public."AccountBoardPlacement" USING btree ("ownerId", "companyId");


--
-- Name: Activity_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Activity_createdAt_idx" ON public."Activity" USING btree ("createdAt");


--
-- Name: Activity_type_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Activity_type_idx" ON public."Activity" USING btree (type);


--
-- Name: AuditLog_actorId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "AuditLog_actorId_idx" ON public."AuditLog" USING btree ("actorId");


--
-- Name: AuditLog_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "AuditLog_createdAt_idx" ON public."AuditLog" USING btree ("createdAt");


--
-- Name: AuditLog_entity_entityId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "AuditLog_entity_entityId_idx" ON public."AuditLog" USING btree (entity, "entityId");


--
-- Name: Company_accountNumber_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Company_accountNumber_key" ON public."Company" USING btree ("accountNumber");


--
-- Name: Company_city_state_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_city_state_idx" ON public."Company" USING btree (city, state);


--
-- Name: Company_companySize_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_companySize_idx" ON public."Company" USING btree ("companySize");


--
-- Name: Company_createdById_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_createdById_idx" ON public."Company" USING btree ("createdById");


--
-- Name: Company_customerSince_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_customerSince_idx" ON public."Company" USING btree ("customerSince");


--
-- Name: Company_customerType_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_customerType_idx" ON public."Company" USING btree ("customerType");


--
-- Name: Company_isArchived_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_isArchived_createdAt_idx" ON public."Company" USING btree ("isArchived", "createdAt");


--
-- Name: Company_isArchived_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_isArchived_idx" ON public."Company" USING btree ("isArchived");


--
-- Name: Company_isArchived_updatedAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_isArchived_updatedAt_idx" ON public."Company" USING btree ("isArchived", "updatedAt");


--
-- Name: Company_lifecycleStage_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_lifecycleStage_idx" ON public."Company" USING btree ("lifecycleStage");


--
-- Name: Company_name_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_name_idx" ON public."Company" USING btree (name);


--
-- Name: Company_ownerId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_ownerId_idx" ON public."Company" USING btree ("ownerId");


--
-- Name: Company_parentCompanyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Company_parentCompanyId_idx" ON public."Company" USING btree ("parentCompanyId");


--
-- Name: Contact_companyId_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_companyId_createdAt_idx" ON public."Contact" USING btree ("companyId", "createdAt");


--
-- Name: Contact_companyId_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Contact_companyId_email_key" ON public."Contact" USING btree ("companyId", email);


--
-- Name: Contact_contactSource_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_contactSource_idx" ON public."Contact" USING btree ("contactSource");


--
-- Name: Contact_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_createdAt_idx" ON public."Contact" USING btree ("createdAt");


--
-- Name: Contact_email_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_email_idx" ON public."Contact" USING btree (email);


--
-- Name: Contact_firstName_lastName_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_firstName_lastName_idx" ON public."Contact" USING btree ("firstName", "lastName");


--
-- Name: Contact_lastContactedAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_lastContactedAt_idx" ON public."Contact" USING btree ("lastContactedAt");


--
-- Name: Contact_leadStatus_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_leadStatus_idx" ON public."Contact" USING btree ("leadStatus");


--
-- Name: Contact_lifecycleStage_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_lifecycleStage_idx" ON public."Contact" USING btree ("lifecycleStage");


--
-- Name: Contact_nextFollowUpAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_nextFollowUpAt_idx" ON public."Contact" USING btree ("nextFollowUpAt");


--
-- Name: Contact_ownerId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_ownerId_idx" ON public."Contact" USING btree ("ownerId");


--
-- Name: Contact_phone_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Contact_phone_idx" ON public."Contact" USING btree (phone);


--
-- Name: Deal_closeDate_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Deal_closeDate_idx" ON public."Deal" USING btree ("closeDate");


--
-- Name: Deal_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Deal_createdAt_idx" ON public."Deal" USING btree ("createdAt");


--
-- Name: Deal_expectedCloseDate_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Deal_expectedCloseDate_idx" ON public."Deal" USING btree ("expectedCloseDate");


--
-- Name: Deal_lastActivityAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Deal_lastActivityAt_idx" ON public."Deal" USING btree ("lastActivityAt");


--
-- Name: Deal_ownerId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Deal_ownerId_idx" ON public."Deal" USING btree ("ownerId");


--
-- Name: Deal_pipelineId_stageId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Deal_pipelineId_stageId_idx" ON public."Deal" USING btree ("pipelineId", "stageId");


--
-- Name: Deal_pipeline_stage_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Deal_pipeline_stage_idx" ON public."Deal" USING btree (pipeline, stage);


--
-- Name: Deal_probability_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Deal_probability_idx" ON public."Deal" USING btree (probability);


--
-- Name: Deal_productCategory_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Deal_productCategory_idx" ON public."Deal" USING btree ("productCategory");


--
-- Name: Deal_stageChangedAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Deal_stageChangedAt_idx" ON public."Deal" USING btree ("stageChangedAt");


--
-- Name: Dealer_code_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Dealer_code_key" ON public."Dealer" USING btree (code);


--
-- Name: Dealer_name_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Dealer_name_idx" ON public."Dealer" USING btree (name);


--
-- Name: Dealer_region_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Dealer_region_idx" ON public."Dealer" USING btree (region);


--
-- Name: FollowUp_completedAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FollowUp_completedAt_idx" ON public."FollowUp" USING btree ("completedAt");


--
-- Name: FollowUp_dueAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "FollowUp_dueAt_idx" ON public."FollowUp" USING btree ("dueAt");


--
-- Name: IdempotencyRecord_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IdempotencyRecord_createdAt_idx" ON public."IdempotencyRecord" USING btree ("createdAt");


--
-- Name: IdempotencyRecord_key_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IdempotencyRecord_key_key" ON public."IdempotencyRecord" USING btree (key);


--
-- Name: Integration_provider_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Integration_provider_idx" ON public."Integration" USING btree (provider);


--
-- Name: Lead_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Lead_createdAt_idx" ON public."Lead" USING btree ("createdAt");


--
-- Name: Lead_expectedCloseAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Lead_expectedCloseAt_idx" ON public."Lead" USING btree ("expectedCloseAt");


--
-- Name: Lead_ownerId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Lead_ownerId_idx" ON public."Lead" USING btree ("ownerId");


--
-- Name: Lead_priority_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Lead_priority_idx" ON public."Lead" USING btree (priority);


--
-- Name: Lead_status_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Lead_status_idx" ON public."Lead" USING btree (status);


--
-- Name: MeetingReminder_meetingId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "MeetingReminder_meetingId_idx" ON public."MeetingReminder" USING btree ("meetingId");


--
-- Name: MeetingReminder_meetingId_offsetMin_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "MeetingReminder_meetingId_offsetMin_key" ON public."MeetingReminder" USING btree ("meetingId", "offsetMin");


--
-- Name: MeetingReminder_remindAt_dismissed_delivered_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "MeetingReminder_remindAt_dismissed_delivered_idx" ON public."MeetingReminder" USING btree ("remindAt", dismissed, delivered);


--
-- Name: Meeting_activityAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Meeting_activityAt_idx" ON public."Meeting" USING btree ("activityAt");


--
-- Name: Meeting_companyId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Meeting_companyId_idx" ON public."Meeting" USING btree ("companyId");


--
-- Name: Meeting_contactId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Meeting_contactId_idx" ON public."Meeting" USING btree ("contactId");


--
-- Name: Meeting_dealId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Meeting_dealId_idx" ON public."Meeting" USING btree ("dealId");


--
-- Name: Meeting_outcome_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Meeting_outcome_idx" ON public."Meeting" USING btree (outcome);


--
-- Name: Meeting_ownerId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Meeting_ownerId_idx" ON public."Meeting" USING btree ("ownerId");


--
-- Name: Meeting_type_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Meeting_type_idx" ON public."Meeting" USING btree (type);


--
-- Name: NoteActivity_activityId_kind_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "NoteActivity_activityId_kind_idx" ON public."NoteActivity" USING btree ("activityId", kind);


--
-- Name: NoteActivity_noteId_activityId_kind_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "NoteActivity_noteId_activityId_kind_key" ON public."NoteActivity" USING btree ("noteId", "activityId", kind);


--
-- Name: Permission_action_subject_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Permission_action_subject_key" ON public."Permission" USING btree (action, subject);


--
-- Name: Permission_subject_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Permission_subject_idx" ON public."Permission" USING btree (subject);


--
-- Name: PipelineStage_order_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "PipelineStage_order_idx" ON public."PipelineStage" USING btree ("order");


--
-- Name: PipelineStage_pipelineId_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "PipelineStage_pipelineId_name_key" ON public."PipelineStage" USING btree ("pipelineId", name);


--
-- Name: PipelineStage_pipelineId_order_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "PipelineStage_pipelineId_order_idx" ON public."PipelineStage" USING btree ("pipelineId", "order");


--
-- Name: Pipeline_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Pipeline_name_key" ON public."Pipeline" USING btree (name);


--
-- Name: ProductVariant_inStock_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ProductVariant_inStock_idx" ON public."ProductVariant" USING btree ("inStock");


--
-- Name: ProductVariant_productId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "ProductVariant_productId_idx" ON public."ProductVariant" USING btree ("productId");


--
-- Name: ProductVariant_sku_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "ProductVariant_sku_key" ON public."ProductVariant" USING btree (sku);


--
-- Name: Product_category_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Product_category_idx" ON public."Product" USING btree (category);


--
-- Name: Product_isArchived_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Product_isArchived_idx" ON public."Product" USING btree ("isArchived");


--
-- Name: Product_name_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Product_name_idx" ON public."Product" USING btree (name);


--
-- Name: Product_sku_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Product_sku_key" ON public."Product" USING btree (sku);


--
-- Name: Product_slug_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Product_slug_key" ON public."Product" USING btree (slug);


--
-- Name: Role_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Role_name_key" ON public."Role" USING btree (name);


--
-- Name: Segment_createdById_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Segment_createdById_idx" ON public."Segment" USING btree ("createdById");


--
-- Name: Segment_isDeleted_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Segment_isDeleted_idx" ON public."Segment" USING btree ("isDeleted");


--
-- Name: Segment_objectType_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Segment_objectType_idx" ON public."Segment" USING btree ("objectType");


--
-- Name: Segment_updatedAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Segment_updatedAt_idx" ON public."Segment" USING btree ("updatedAt");


--
-- Name: Setting_key_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Setting_key_key" ON public."Setting" USING btree (key);


--
-- Name: Task_companyId_doneAt_dueAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Task_companyId_doneAt_dueAt_idx" ON public."Task" USING btree ("companyId", "doneAt", "dueAt");


--
-- Name: Task_contactId_doneAt_dueAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Task_contactId_doneAt_dueAt_idx" ON public."Task" USING btree ("contactId", "doneAt", "dueAt");


--
-- Name: Task_doneAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Task_doneAt_idx" ON public."Task" USING btree ("doneAt");


--
-- Name: Task_dueAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Task_dueAt_idx" ON public."Task" USING btree ("dueAt");


--
-- Name: User_email_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "User_email_idx" ON public."User" USING btree (email);


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: User_isActive_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "User_isActive_idx" ON public."User" USING btree ("isActive");


--
-- Name: User_managerId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "User_managerId_idx" ON public."User" USING btree ("managerId");


--
-- Name: User_sourceStaffId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "User_sourceStaffId_key" ON public."User" USING btree ("sourceStaffId");


--
-- Name: Visit_visitedAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "Visit_visitedAt_idx" ON public."Visit" USING btree ("visitedAt");


--
-- Name: ix_realtime_subscription_entity; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX ix_realtime_subscription_entity ON realtime.subscription USING btree (entity);


--
-- Name: messages_replay_index; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE INDEX messages_replay_index ON ONLY realtime.messages USING btree (topic, inserted_at DESC, COALESCE(expires_at, 'infinity'::timestamp without time zone)) WHERE ((extension = 'broadcast'::text) AND (private = true));


--
-- Name: subscription_subscription_id_entity_filters_hash_key; Type: INDEX; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE UNIQUE INDEX subscription_subscription_id_entity_filters_hash_key ON realtime.subscription USING btree (subscription_id, entity, realtime.filters_hash(filters), action_filter, COALESCE(selected_columns, '{}'::text[]));


--
-- Name: bname; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX bname ON storage.buckets USING btree (name);


--
-- Name: bucket_lifecycle_states_due_idx; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX bucket_lifecycle_states_due_idx ON storage.bucket_lifecycle_states USING btree (next_run_at, bucket_id) WHERE (next_run_at IS NOT NULL);


--
-- Name: buckets_analytics_unique_name_idx; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX buckets_analytics_unique_name_idx ON storage.buckets_analytics USING btree (name) WHERE (deleted_at IS NULL);


--
-- Name: idx_multipart_uploads_list; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX idx_multipart_uploads_list ON storage.s3_multipart_uploads USING btree (bucket_id, key, created_at);


--
-- Name: idx_multipart_uploads_parts_upload_part; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX idx_multipart_uploads_parts_upload_part ON storage.s3_multipart_uploads_parts USING btree (upload_id, part_number);


--
-- Name: idx_objects_bucket_id_name; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX idx_objects_bucket_id_name ON storage.objects USING btree (bucket_id, name COLLATE "C");


--
-- Name: idx_objects_bucket_id_name_lower; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX idx_objects_bucket_id_name_lower ON storage.objects USING btree (bucket_id, lower(name) COLLATE "C");


--
-- Name: idx_objects_current_version; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX idx_objects_current_version ON storage.objects USING btree (bucket_id, name COLLATE "C") WHERE (archived_at IS NULL);


--
-- Name: idx_objects_delete_markers; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX idx_objects_delete_markers ON storage.objects USING btree (bucket_id, name COLLATE "C") WHERE is_delete_marker;


--
-- Name: idx_objects_null_version; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX idx_objects_null_version ON storage.objects USING btree (bucket_id, name COLLATE "C") WHERE (NOT is_versioned);


--
-- Name: lifecycle_abandoned_artifacts_attempted_at_idx; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX lifecycle_abandoned_artifacts_attempted_at_idx ON storage.lifecycle_abandoned_artifacts USING btree (attempted_at);


--
-- Name: name_prefix_search; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX name_prefix_search ON storage.objects USING btree (name text_pattern_ops);


--
-- Name: objects_archived_due_idx; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE INDEX objects_archived_due_idx ON storage.objects USING btree (bucket_id, archived_at, name COLLATE "C") INCLUDE (id, version, is_delete_marker) WHERE (archived_at IS NOT NULL);


--
-- Name: objects_archived_order_uq; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX objects_archived_order_uq ON storage.objects USING btree (bucket_id, name COLLATE "C", archived_at) WHERE (archived_at IS NOT NULL);


--
-- Name: objects_bucket_id_name_version_key; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX objects_bucket_id_name_version_key ON storage.objects USING btree (bucket_id, name COLLATE "C", version) NULLS NOT DISTINCT;


--
-- Name: vector_indexes_name_bucket_id_idx; Type: INDEX; Schema: storage; Owner: supabase_storage_admin
--

CREATE UNIQUE INDEX vector_indexes_name_bucket_id_idx ON storage.vector_indexes USING btree (name, bucket_id);


--
-- Name: subscription tr_check_filters; Type: TRIGGER; Schema: realtime; Owner: supabase_realtime_admin
--

CREATE TRIGGER tr_check_filters BEFORE INSERT OR UPDATE ON realtime.subscription FOR EACH ROW EXECUTE FUNCTION realtime.subscription_check_filters();


--
-- Name: buckets enforce_bucket_name_length_trigger; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER enforce_bucket_name_length_trigger BEFORE INSERT OR UPDATE OF name ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_bucket_name_length();


--
-- Name: buckets enforce_versioning_status_transition; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER enforce_versioning_status_transition BEFORE UPDATE OF versioning_status ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_versioning_status_transition();


--
-- Name: buckets protect_active_lifecycle_states; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_active_lifecycle_states BEFORE DELETE ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_active_lifecycle_states();


--
-- Name: buckets protect_bucket_control_insert; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_bucket_control_insert BEFORE INSERT ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_bucket_control_columns('service_role');


--
-- Name: buckets protect_bucket_control_update; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_bucket_control_update BEFORE UPDATE OF lifecycle_configuration, lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.protect_bucket_control_columns();


--
-- Name: buckets protect_bucket_control_update_role; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_bucket_control_update_role AFTER UPDATE OF lifecycle_configuration, lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_bucket_lifecycle_service_role('service_role');


--
-- Name: buckets protect_buckets_delete; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_buckets_delete BEFORE DELETE ON storage.buckets FOR EACH STATEMENT EXECUTE FUNCTION storage.protect_delete();


--
-- Name: objects protect_objects_delete; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER protect_objects_delete BEFORE DELETE ON storage.objects FOR EACH STATEMENT EXECUTE FUNCTION storage.protect_delete();


--
-- Name: objects update_objects_updated_at; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER update_objects_updated_at BEFORE UPDATE ON storage.objects FOR EACH ROW EXECUTE FUNCTION storage.update_updated_at_column();


--
-- Name: buckets wake_lifecycle_on_policy_write; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER wake_lifecycle_on_policy_write AFTER INSERT OR UPDATE OF lifecycle_configuration_generation ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.wake_lifecycle_state();


--
-- Name: buckets wake_lifecycle_on_versioning_enable; Type: TRIGGER; Schema: storage; Owner: supabase_storage_admin
--

CREATE TRIGGER wake_lifecycle_on_versioning_enable AFTER UPDATE OF versioning_status ON storage.buckets FOR EACH ROW WHEN ((new.lifecycle_configuration IS NOT NULL)) EXECUTE FUNCTION storage.wake_lifecycle_state();


--
-- Name: identities identities_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: mfa_amr_claims mfa_amr_claims_session_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT mfa_amr_claims_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;


--
-- Name: mfa_challenges mfa_challenges_auth_factor_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_challenges
    ADD CONSTRAINT mfa_challenges_auth_factor_id_fkey FOREIGN KEY (factor_id) REFERENCES auth.mfa_factors(id) ON DELETE CASCADE;


--
-- Name: mfa_factors mfa_factors_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_mfa_factor_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_mfa_factor_id_fkey FOREIGN KEY (mfa_factor_id) REFERENCES auth.mfa_factors(id) ON DELETE CASCADE;


--
-- Name: mfa_recovery_code_sets mfa_recovery_code_sets_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_code_sets
    ADD CONSTRAINT mfa_recovery_code_sets_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: mfa_recovery_codes mfa_recovery_codes_mfa_recovery_code_set_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.mfa_recovery_codes
    ADD CONSTRAINT mfa_recovery_codes_mfa_recovery_code_set_id_fkey FOREIGN KEY (mfa_recovery_code_set_id) REFERENCES auth.mfa_recovery_code_sets(id) ON DELETE CASCADE;


--
-- Name: oauth_authorizations oauth_authorizations_client_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_client_id_fkey FOREIGN KEY (client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;


--
-- Name: oauth_authorizations oauth_authorizations_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_authorizations
    ADD CONSTRAINT oauth_authorizations_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: oauth_consents oauth_consents_client_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_client_id_fkey FOREIGN KEY (client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;


--
-- Name: oauth_consents oauth_consents_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.oauth_consents
    ADD CONSTRAINT oauth_consents_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: one_time_tokens one_time_tokens_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.one_time_tokens
    ADD CONSTRAINT one_time_tokens_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: refresh_tokens refresh_tokens_session_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;


--
-- Name: saml_providers saml_providers_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: saml_relay_states saml_relay_states_flow_state_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_flow_state_id_fkey FOREIGN KEY (flow_state_id) REFERENCES auth.flow_state(id) ON DELETE CASCADE;


--
-- Name: saml_relay_states saml_relay_states_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: scim_tokens scim_tokens_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.scim_tokens
    ADD CONSTRAINT scim_tokens_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: scim_users scim_users_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.scim_users
    ADD CONSTRAINT scim_users_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: scim_users scim_users_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.scim_users
    ADD CONSTRAINT scim_users_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;


--
-- Name: sessions sessions_oauth_client_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_oauth_client_id_fkey FOREIGN KEY (oauth_client_id) REFERENCES auth.oauth_clients(id) ON DELETE CASCADE;


--
-- Name: sessions sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: sso_domains sso_domains_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.sso_domains
    ADD CONSTRAINT sso_domains_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: webauthn_challenges webauthn_challenges_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.webauthn_challenges
    ADD CONSTRAINT webauthn_challenges_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: webauthn_credentials webauthn_credentials_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE ONLY auth.webauthn_credentials
    ADD CONSTRAINT webauthn_credentials_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: AccountBoardColumn AccountBoardColumn_ownerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AccountBoardColumn"
    ADD CONSTRAINT "AccountBoardColumn_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AccountBoardPlacement AccountBoardPlacement_columnId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AccountBoardPlacement"
    ADD CONSTRAINT "AccountBoardPlacement_columnId_fkey" FOREIGN KEY ("columnId") REFERENCES public."AccountBoardColumn"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AccountBoardPlacement AccountBoardPlacement_companyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AccountBoardPlacement"
    ADD CONSTRAINT "AccountBoardPlacement_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES public."Company"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: AccountBoardPlacement AccountBoardPlacement_ownerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AccountBoardPlacement"
    ADD CONSTRAINT "AccountBoardPlacement_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Activity Activity_contactId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Activity"
    ADD CONSTRAINT "Activity_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES public."Contact"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Activity Activity_leadId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Activity"
    ADD CONSTRAINT "Activity_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES public."Lead"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Activity Activity_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Activity"
    ADD CONSTRAINT "Activity_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: AuditLog AuditLog_actorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AuditLog"
    ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Company Company_createdById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Company"
    ADD CONSTRAINT "Company_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Company Company_ownerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Company"
    ADD CONSTRAINT "Company_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Company Company_parentCompanyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Company"
    ADD CONSTRAINT "Company_parentCompanyId_fkey" FOREIGN KEY ("parentCompanyId") REFERENCES public."Company"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Contact Contact_companyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Contact"
    ADD CONSTRAINT "Contact_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES public."Company"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Contact Contact_ownerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Contact"
    ADD CONSTRAINT "Contact_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Deal Deal_companyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Deal"
    ADD CONSTRAINT "Deal_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES public."Company"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Deal Deal_contactId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Deal"
    ADD CONSTRAINT "Deal_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES public."Contact"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Deal Deal_ownerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Deal"
    ADD CONSTRAINT "Deal_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Deal Deal_pipelineId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Deal"
    ADD CONSTRAINT "Deal_pipelineId_fkey" FOREIGN KEY ("pipelineId") REFERENCES public."Pipeline"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Deal Deal_stageId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Deal"
    ADD CONSTRAINT "Deal_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES public."PipelineStage"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Dealer Dealer_companyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Dealer"
    ADD CONSTRAINT "Dealer_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES public."Company"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: FileAsset FileAsset_leadId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FileAsset"
    ADD CONSTRAINT "FileAsset_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES public."Lead"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: FollowUp FollowUp_companyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FollowUp"
    ADD CONSTRAINT "FollowUp_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES public."Company"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: FollowUp FollowUp_leadId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FollowUp"
    ADD CONSTRAINT "FollowUp_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES public."Lead"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: FollowUp FollowUp_noteId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FollowUp"
    ADD CONSTRAINT "FollowUp_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES public."Note"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: FollowUp FollowUp_ownerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FollowUp"
    ADD CONSTRAINT "FollowUp_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Lead Lead_companyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Lead"
    ADD CONSTRAINT "Lead_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES public."Company"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Lead Lead_contactId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Lead"
    ADD CONSTRAINT "Lead_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES public."Contact"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Lead Lead_dealerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Lead"
    ADD CONSTRAINT "Lead_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES public."Dealer"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Lead Lead_ownerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Lead"
    ADD CONSTRAINT "Lead_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Lead Lead_stageId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Lead"
    ADD CONSTRAINT "Lead_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES public."PipelineStage"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: MeetingReminder MeetingReminder_meetingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MeetingReminder"
    ADD CONSTRAINT "MeetingReminder_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES public."Meeting"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Meeting Meeting_companyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Meeting"
    ADD CONSTRAINT "Meeting_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES public."Company"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Meeting Meeting_contactId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Meeting"
    ADD CONSTRAINT "Meeting_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES public."Contact"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Meeting Meeting_dealId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Meeting"
    ADD CONSTRAINT "Meeting_dealId_fkey" FOREIGN KEY ("dealId") REFERENCES public."Deal"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Meeting Meeting_ownerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Meeting"
    ADD CONSTRAINT "Meeting_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: NoteActivity NoteActivity_noteId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NoteActivity"
    ADD CONSTRAINT "NoteActivity_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES public."Note"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Note Note_authorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Note"
    ADD CONSTRAINT "Note_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Note Note_companyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Note"
    ADD CONSTRAINT "Note_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES public."Company"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Note Note_contactId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Note"
    ADD CONSTRAINT "Note_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES public."Contact"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Note Note_leadId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Note"
    ADD CONSTRAINT "Note_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES public."Lead"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: PipelineStage PipelineStage_pipelineId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PipelineStage"
    ADD CONSTRAINT "PipelineStage_pipelineId_fkey" FOREIGN KEY ("pipelineId") REFERENCES public."Pipeline"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ProductVariant ProductVariant_productId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProductVariant"
    ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES public."Product"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: RolePermission RolePermission_permissionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."RolePermission"
    ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES public."Permission"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: RolePermission RolePermission_roleId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."RolePermission"
    ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES public."Role"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Segment Segment_createdById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Segment"
    ADD CONSTRAINT "Segment_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Task Task_assigneeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Task"
    ADD CONSTRAINT "Task_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Task Task_companyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Task"
    ADD CONSTRAINT "Task_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES public."Company"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Task Task_contactId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Task"
    ADD CONSTRAINT "Task_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES public."Contact"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Task Task_leadId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Task"
    ADD CONSTRAINT "Task_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES public."Lead"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: UserRole UserRole_roleId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserRole"
    ADD CONSTRAINT "UserRole_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES public."Role"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: UserRole UserRole_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserRole"
    ADD CONSTRAINT "UserRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: User User_managerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Visit Visit_dealerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Visit"
    ADD CONSTRAINT "Visit_dealerId_fkey" FOREIGN KEY ("dealerId") REFERENCES public."Dealer"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Visit Visit_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Visit"
    ADD CONSTRAINT "Visit_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: bucket_lifecycle_states bucket_lifecycle_states_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.bucket_lifecycle_states
    ADD CONSTRAINT bucket_lifecycle_states_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id) ON DELETE CASCADE;


--
-- Name: objects objects_bucketId_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.objects
    ADD CONSTRAINT "objects_bucketId_fkey" FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads s3_multipart_uploads_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.s3_multipart_uploads
    ADD CONSTRAINT s3_multipart_uploads_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_upload_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_upload_id_fkey FOREIGN KEY (upload_id) REFERENCES storage.s3_multipart_uploads(id) ON DELETE CASCADE;


--
-- Name: vector_indexes vector_indexes_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE ONLY storage.vector_indexes
    ADD CONSTRAINT vector_indexes_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets_vectors(id);


--
-- Name: audit_log_entries; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.audit_log_entries ENABLE ROW LEVEL SECURITY;

--
-- Name: flow_state; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.flow_state ENABLE ROW LEVEL SECURITY;

--
-- Name: identities; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.identities ENABLE ROW LEVEL SECURITY;

--
-- Name: instances; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.instances ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_amr_claims; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.mfa_amr_claims ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_challenges; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.mfa_challenges ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_factors; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.mfa_factors ENABLE ROW LEVEL SECURITY;

--
-- Name: one_time_tokens; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.one_time_tokens ENABLE ROW LEVEL SECURITY;

--
-- Name: refresh_tokens; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.refresh_tokens ENABLE ROW LEVEL SECURITY;

--
-- Name: saml_providers; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.saml_providers ENABLE ROW LEVEL SECURITY;

--
-- Name: saml_relay_states; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.saml_relay_states ENABLE ROW LEVEL SECURITY;

--
-- Name: schema_migrations; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.schema_migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: sessions; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.sessions ENABLE ROW LEVEL SECURITY;

--
-- Name: sso_domains; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.sso_domains ENABLE ROW LEVEL SECURITY;

--
-- Name: sso_providers; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.sso_providers ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;

--
-- Name: messages; Type: ROW SECURITY; Schema: realtime; Owner: supabase_realtime_admin
--

ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

--
-- Name: bucket_lifecycle_states; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.bucket_lifecycle_states ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets_analytics; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.buckets_analytics ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets_vectors; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.buckets_vectors ENABLE ROW LEVEL SECURITY;

--
-- Name: lifecycle_abandoned_artifacts; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.lifecycle_abandoned_artifacts ENABLE ROW LEVEL SECURITY;

--
-- Name: migrations; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: objects; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

--
-- Name: s3_multipart_uploads; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.s3_multipart_uploads ENABLE ROW LEVEL SECURITY;

--
-- Name: s3_multipart_uploads_parts; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.s3_multipart_uploads_parts ENABLE ROW LEVEL SECURITY;

--
-- Name: vector_indexes; Type: ROW SECURITY; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.vector_indexes ENABLE ROW LEVEL SECURITY;

--
-- Name: supabase_realtime; Type: PUBLICATION; Schema: -; Owner: postgres
--

CREATE PUBLICATION supabase_realtime WITH (publish = 'insert, update, delete, truncate');


ALTER PUBLICATION supabase_realtime OWNER TO postgres;

--
-- Name: SCHEMA auth; Type: ACL; Schema: -; Owner: supabase_admin
--

GRANT USAGE ON SCHEMA auth TO anon;
GRANT USAGE ON SCHEMA auth TO authenticated;
GRANT USAGE ON SCHEMA auth TO service_role;
GRANT ALL ON SCHEMA auth TO supabase_auth_admin;
GRANT ALL ON SCHEMA auth TO dashboard_user;
GRANT USAGE ON SCHEMA auth TO postgres;


--
-- Name: SCHEMA extensions; Type: ACL; Schema: -; Owner: postgres
--

GRANT USAGE ON SCHEMA extensions TO anon;
GRANT USAGE ON SCHEMA extensions TO authenticated;
GRANT USAGE ON SCHEMA extensions TO service_role;
GRANT ALL ON SCHEMA extensions TO dashboard_user;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;


--
-- Name: SCHEMA realtime; Type: ACL; Schema: -; Owner: supabase_admin
--

GRANT USAGE ON SCHEMA realtime TO postgres WITH GRANT OPTION;
GRANT USAGE ON SCHEMA realtime TO anon;
GRANT USAGE ON SCHEMA realtime TO service_role;
GRANT ALL ON SCHEMA realtime TO supabase_realtime_admin;
GRANT USAGE ON SCHEMA realtime TO authenticated;


--
-- Name: SCHEMA storage; Type: ACL; Schema: -; Owner: supabase_admin
--

GRANT USAGE ON SCHEMA storage TO postgres WITH GRANT OPTION;
GRANT USAGE ON SCHEMA storage TO anon;
GRANT USAGE ON SCHEMA storage TO authenticated;
GRANT USAGE ON SCHEMA storage TO service_role;
GRANT ALL ON SCHEMA storage TO supabase_storage_admin WITH GRANT OPTION;
GRANT ALL ON SCHEMA storage TO dashboard_user;


--
-- Name: SCHEMA vault; Type: ACL; Schema: -; Owner: supabase_admin
--

GRANT USAGE ON SCHEMA vault TO postgres WITH GRANT OPTION;
GRANT USAGE ON SCHEMA vault TO service_role;


--
-- Name: FUNCTION email(); Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON FUNCTION auth.email() TO dashboard_user;


--
-- Name: FUNCTION jwt(); Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON FUNCTION auth.jwt() TO postgres;
GRANT ALL ON FUNCTION auth.jwt() TO dashboard_user;


--
-- Name: FUNCTION role(); Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON FUNCTION auth.role() TO dashboard_user;


--
-- Name: FUNCTION uid(); Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON FUNCTION auth.uid() TO dashboard_user;


--
-- Name: FUNCTION armor(bytea); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.armor(bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.armor(bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.armor(bytea) TO dashboard_user;


--
-- Name: FUNCTION armor(bytea, text[], text[]); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.armor(bytea, text[], text[]) FROM postgres;
GRANT ALL ON FUNCTION extensions.armor(bytea, text[], text[]) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.armor(bytea, text[], text[]) TO dashboard_user;


--
-- Name: FUNCTION crypt(text, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.crypt(text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.crypt(text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.crypt(text, text) TO dashboard_user;


--
-- Name: FUNCTION dearmor(text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.dearmor(text) FROM postgres;
GRANT ALL ON FUNCTION extensions.dearmor(text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.dearmor(text) TO dashboard_user;


--
-- Name: FUNCTION decrypt(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.decrypt(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.decrypt(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.decrypt(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION decrypt_iv(bytea, bytea, bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.decrypt_iv(bytea, bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.decrypt_iv(bytea, bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.decrypt_iv(bytea, bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION digest(bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.digest(bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.digest(bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.digest(bytea, text) TO dashboard_user;


--
-- Name: FUNCTION digest(text, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.digest(text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.digest(text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.digest(text, text) TO dashboard_user;


--
-- Name: FUNCTION encrypt(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.encrypt(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.encrypt(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.encrypt(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION encrypt_iv(bytea, bytea, bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.encrypt_iv(bytea, bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.encrypt_iv(bytea, bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.encrypt_iv(bytea, bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION gen_random_bytes(integer); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.gen_random_bytes(integer) FROM postgres;
GRANT ALL ON FUNCTION extensions.gen_random_bytes(integer) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.gen_random_bytes(integer) TO dashboard_user;


--
-- Name: FUNCTION gen_random_uuid(); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.gen_random_uuid() FROM postgres;
GRANT ALL ON FUNCTION extensions.gen_random_uuid() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.gen_random_uuid() TO dashboard_user;


--
-- Name: FUNCTION gen_salt(text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.gen_salt(text) FROM postgres;
GRANT ALL ON FUNCTION extensions.gen_salt(text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.gen_salt(text) TO dashboard_user;


--
-- Name: FUNCTION gen_salt(text, integer); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.gen_salt(text, integer) FROM postgres;
GRANT ALL ON FUNCTION extensions.gen_salt(text, integer) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.gen_salt(text, integer) TO dashboard_user;


--
-- Name: FUNCTION grant_pg_cron_access(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

REVOKE ALL ON FUNCTION extensions.grant_pg_cron_access() FROM supabase_admin;
GRANT ALL ON FUNCTION extensions.grant_pg_cron_access() TO supabase_admin WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.grant_pg_cron_access() TO dashboard_user;


--
-- Name: FUNCTION grant_pg_graphql_access(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.grant_pg_graphql_access() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION grant_pg_net_access(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

REVOKE ALL ON FUNCTION extensions.grant_pg_net_access() FROM supabase_admin;
GRANT ALL ON FUNCTION extensions.grant_pg_net_access() TO supabase_admin WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.grant_pg_net_access() TO dashboard_user;


--
-- Name: FUNCTION hmac(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.hmac(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.hmac(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.hmac(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION hmac(text, text, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.hmac(text, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.hmac(text, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.hmac(text, text, text) TO dashboard_user;


--
-- Name: FUNCTION pg_stat_statements(showtext boolean, OUT userid oid, OUT dbid oid, OUT toplevel boolean, OUT queryid bigint, OUT query text, OUT plans bigint, OUT total_plan_time double precision, OUT min_plan_time double precision, OUT max_plan_time double precision, OUT mean_plan_time double precision, OUT stddev_plan_time double precision, OUT calls bigint, OUT total_exec_time double precision, OUT min_exec_time double precision, OUT max_exec_time double precision, OUT mean_exec_time double precision, OUT stddev_exec_time double precision, OUT rows bigint, OUT shared_blks_hit bigint, OUT shared_blks_read bigint, OUT shared_blks_dirtied bigint, OUT shared_blks_written bigint, OUT local_blks_hit bigint, OUT local_blks_read bigint, OUT local_blks_dirtied bigint, OUT local_blks_written bigint, OUT temp_blks_read bigint, OUT temp_blks_written bigint, OUT shared_blk_read_time double precision, OUT shared_blk_write_time double precision, OUT local_blk_read_time double precision, OUT local_blk_write_time double precision, OUT temp_blk_read_time double precision, OUT temp_blk_write_time double precision, OUT wal_records bigint, OUT wal_fpi bigint, OUT wal_bytes numeric, OUT jit_functions bigint, OUT jit_generation_time double precision, OUT jit_inlining_count bigint, OUT jit_inlining_time double precision, OUT jit_optimization_count bigint, OUT jit_optimization_time double precision, OUT jit_emission_count bigint, OUT jit_emission_time double precision, OUT jit_deform_count bigint, OUT jit_deform_time double precision, OUT stats_since timestamp with time zone, OUT minmax_stats_since timestamp with time zone); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pg_stat_statements(showtext boolean, OUT userid oid, OUT dbid oid, OUT toplevel boolean, OUT queryid bigint, OUT query text, OUT plans bigint, OUT total_plan_time double precision, OUT min_plan_time double precision, OUT max_plan_time double precision, OUT mean_plan_time double precision, OUT stddev_plan_time double precision, OUT calls bigint, OUT total_exec_time double precision, OUT min_exec_time double precision, OUT max_exec_time double precision, OUT mean_exec_time double precision, OUT stddev_exec_time double precision, OUT rows bigint, OUT shared_blks_hit bigint, OUT shared_blks_read bigint, OUT shared_blks_dirtied bigint, OUT shared_blks_written bigint, OUT local_blks_hit bigint, OUT local_blks_read bigint, OUT local_blks_dirtied bigint, OUT local_blks_written bigint, OUT temp_blks_read bigint, OUT temp_blks_written bigint, OUT shared_blk_read_time double precision, OUT shared_blk_write_time double precision, OUT local_blk_read_time double precision, OUT local_blk_write_time double precision, OUT temp_blk_read_time double precision, OUT temp_blk_write_time double precision, OUT wal_records bigint, OUT wal_fpi bigint, OUT wal_bytes numeric, OUT jit_functions bigint, OUT jit_generation_time double precision, OUT jit_inlining_count bigint, OUT jit_inlining_time double precision, OUT jit_optimization_count bigint, OUT jit_optimization_time double precision, OUT jit_emission_count bigint, OUT jit_emission_time double precision, OUT jit_deform_count bigint, OUT jit_deform_time double precision, OUT stats_since timestamp with time zone, OUT minmax_stats_since timestamp with time zone) FROM postgres;
GRANT ALL ON FUNCTION extensions.pg_stat_statements(showtext boolean, OUT userid oid, OUT dbid oid, OUT toplevel boolean, OUT queryid bigint, OUT query text, OUT plans bigint, OUT total_plan_time double precision, OUT min_plan_time double precision, OUT max_plan_time double precision, OUT mean_plan_time double precision, OUT stddev_plan_time double precision, OUT calls bigint, OUT total_exec_time double precision, OUT min_exec_time double precision, OUT max_exec_time double precision, OUT mean_exec_time double precision, OUT stddev_exec_time double precision, OUT rows bigint, OUT shared_blks_hit bigint, OUT shared_blks_read bigint, OUT shared_blks_dirtied bigint, OUT shared_blks_written bigint, OUT local_blks_hit bigint, OUT local_blks_read bigint, OUT local_blks_dirtied bigint, OUT local_blks_written bigint, OUT temp_blks_read bigint, OUT temp_blks_written bigint, OUT shared_blk_read_time double precision, OUT shared_blk_write_time double precision, OUT local_blk_read_time double precision, OUT local_blk_write_time double precision, OUT temp_blk_read_time double precision, OUT temp_blk_write_time double precision, OUT wal_records bigint, OUT wal_fpi bigint, OUT wal_bytes numeric, OUT jit_functions bigint, OUT jit_generation_time double precision, OUT jit_inlining_count bigint, OUT jit_inlining_time double precision, OUT jit_optimization_count bigint, OUT jit_optimization_time double precision, OUT jit_emission_count bigint, OUT jit_emission_time double precision, OUT jit_deform_count bigint, OUT jit_deform_time double precision, OUT stats_since timestamp with time zone, OUT minmax_stats_since timestamp with time zone) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pg_stat_statements(showtext boolean, OUT userid oid, OUT dbid oid, OUT toplevel boolean, OUT queryid bigint, OUT query text, OUT plans bigint, OUT total_plan_time double precision, OUT min_plan_time double precision, OUT max_plan_time double precision, OUT mean_plan_time double precision, OUT stddev_plan_time double precision, OUT calls bigint, OUT total_exec_time double precision, OUT min_exec_time double precision, OUT max_exec_time double precision, OUT mean_exec_time double precision, OUT stddev_exec_time double precision, OUT rows bigint, OUT shared_blks_hit bigint, OUT shared_blks_read bigint, OUT shared_blks_dirtied bigint, OUT shared_blks_written bigint, OUT local_blks_hit bigint, OUT local_blks_read bigint, OUT local_blks_dirtied bigint, OUT local_blks_written bigint, OUT temp_blks_read bigint, OUT temp_blks_written bigint, OUT shared_blk_read_time double precision, OUT shared_blk_write_time double precision, OUT local_blk_read_time double precision, OUT local_blk_write_time double precision, OUT temp_blk_read_time double precision, OUT temp_blk_write_time double precision, OUT wal_records bigint, OUT wal_fpi bigint, OUT wal_bytes numeric, OUT jit_functions bigint, OUT jit_generation_time double precision, OUT jit_inlining_count bigint, OUT jit_inlining_time double precision, OUT jit_optimization_count bigint, OUT jit_optimization_time double precision, OUT jit_emission_count bigint, OUT jit_emission_time double precision, OUT jit_deform_count bigint, OUT jit_deform_time double precision, OUT stats_since timestamp with time zone, OUT minmax_stats_since timestamp with time zone) TO dashboard_user;


--
-- Name: FUNCTION pg_stat_statements_info(OUT dealloc bigint, OUT stats_reset timestamp with time zone); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pg_stat_statements_info(OUT dealloc bigint, OUT stats_reset timestamp with time zone) FROM postgres;
GRANT ALL ON FUNCTION extensions.pg_stat_statements_info(OUT dealloc bigint, OUT stats_reset timestamp with time zone) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pg_stat_statements_info(OUT dealloc bigint, OUT stats_reset timestamp with time zone) TO dashboard_user;


--
-- Name: FUNCTION pg_stat_statements_reset(userid oid, dbid oid, queryid bigint, minmax_only boolean); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pg_stat_statements_reset(userid oid, dbid oid, queryid bigint, minmax_only boolean) FROM postgres;
GRANT ALL ON FUNCTION extensions.pg_stat_statements_reset(userid oid, dbid oid, queryid bigint, minmax_only boolean) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pg_stat_statements_reset(userid oid, dbid oid, queryid bigint, minmax_only boolean) TO dashboard_user;


--
-- Name: FUNCTION pgp_armor_headers(text, OUT key text, OUT value text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_armor_headers(text, OUT key text, OUT value text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_armor_headers(text, OUT key text, OUT value text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_armor_headers(text, OUT key text, OUT value text) TO dashboard_user;


--
-- Name: FUNCTION pgp_key_id(bytea); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_key_id(bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_key_id(bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_key_id(bytea) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt(bytea, bytea); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt(bytea, bytea, text, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt(bytea, bytea, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt_bytea(bytea, bytea); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt_bytea(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_decrypt_bytea(bytea, bytea, text, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_decrypt_bytea(bytea, bytea, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_encrypt(text, bytea); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_encrypt(text, bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt(text, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_encrypt_bytea(bytea, bytea); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea) TO dashboard_user;


--
-- Name: FUNCTION pgp_pub_encrypt_bytea(bytea, bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_pub_encrypt_bytea(bytea, bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_decrypt(bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_decrypt(bytea, text, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt(bytea, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_decrypt_bytea(bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_decrypt_bytea(bytea, text, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_decrypt_bytea(bytea, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_encrypt(text, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_encrypt(text, text, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt(text, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_encrypt_bytea(bytea, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text) TO dashboard_user;


--
-- Name: FUNCTION pgp_sym_encrypt_bytea(bytea, text, text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text, text) FROM postgres;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text, text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.pgp_sym_encrypt_bytea(bytea, text, text) TO dashboard_user;


--
-- Name: FUNCTION pgrst_ddl_watch(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgrst_ddl_watch() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION pgrst_drop_watch(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.pgrst_drop_watch() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION set_graphql_placeholder(); Type: ACL; Schema: extensions; Owner: supabase_admin
--

GRANT ALL ON FUNCTION extensions.set_graphql_placeholder() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION uuid_generate_v1(); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.uuid_generate_v1() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_generate_v1() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_generate_v1() TO dashboard_user;


--
-- Name: FUNCTION uuid_generate_v1mc(); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.uuid_generate_v1mc() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_generate_v1mc() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_generate_v1mc() TO dashboard_user;


--
-- Name: FUNCTION uuid_generate_v3(namespace uuid, name text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.uuid_generate_v3(namespace uuid, name text) FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_generate_v3(namespace uuid, name text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_generate_v3(namespace uuid, name text) TO dashboard_user;


--
-- Name: FUNCTION uuid_generate_v4(); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.uuid_generate_v4() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_generate_v4() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_generate_v4() TO dashboard_user;


--
-- Name: FUNCTION uuid_generate_v5(namespace uuid, name text); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.uuid_generate_v5(namespace uuid, name text) FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_generate_v5(namespace uuid, name text) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_generate_v5(namespace uuid, name text) TO dashboard_user;


--
-- Name: FUNCTION uuid_nil(); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.uuid_nil() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_nil() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_nil() TO dashboard_user;


--
-- Name: FUNCTION uuid_ns_dns(); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.uuid_ns_dns() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_ns_dns() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_ns_dns() TO dashboard_user;


--
-- Name: FUNCTION uuid_ns_oid(); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.uuid_ns_oid() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_ns_oid() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_ns_oid() TO dashboard_user;


--
-- Name: FUNCTION uuid_ns_url(); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.uuid_ns_url() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_ns_url() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_ns_url() TO dashboard_user;


--
-- Name: FUNCTION uuid_ns_x500(); Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON FUNCTION extensions.uuid_ns_x500() FROM postgres;
GRANT ALL ON FUNCTION extensions.uuid_ns_x500() TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION extensions.uuid_ns_x500() TO dashboard_user;


--
-- Name: FUNCTION graphql("operationName" text, query text, variables jsonb, extensions jsonb); Type: ACL; Schema: graphql_public; Owner: supabase_admin
--

GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO postgres;
GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO anon;
GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO authenticated;
GRANT ALL ON FUNCTION graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb) TO service_role;


--
-- Name: FUNCTION pg_reload_conf(); Type: ACL; Schema: pg_catalog; Owner: supabase_admin
--

GRANT ALL ON FUNCTION pg_catalog.pg_reload_conf() TO postgres WITH GRANT OPTION;


--
-- Name: FUNCTION get_auth(p_usename text); Type: ACL; Schema: pgbouncer; Owner: supabase_admin
--

REVOKE ALL ON FUNCTION pgbouncer.get_auth(p_usename text) FROM PUBLIC;
GRANT ALL ON FUNCTION pgbouncer.get_auth(p_usename text) TO pgbouncer;


--
-- Name: FUNCTION apply_rls(wal jsonb, max_record_bytes integer); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO postgres;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO anon;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO authenticated;
GRANT ALL ON FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer) TO service_role;


--
-- Name: FUNCTION authorize(role_name text, topic_name text, claims text, sub text, headers text, read_extensions text[], write_extensions text[], OUT read_allowed boolean[], OUT write_allowed boolean[]); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.authorize(role_name text, topic_name text, claims text, sub text, headers text, read_extensions text[], write_extensions text[], OUT read_allowed boolean[], OUT write_allowed boolean[]) TO postgres;
GRANT ALL ON FUNCTION realtime.authorize(role_name text, topic_name text, claims text, sub text, headers text, read_extensions text[], write_extensions text[], OUT read_allowed boolean[], OUT write_allowed boolean[]) TO dashboard_user;


--
-- Name: FUNCTION broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text) TO postgres;
GRANT ALL ON FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text) TO dashboard_user;


--
-- Name: FUNCTION build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO postgres;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO anon;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO authenticated;
GRANT ALL ON FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) TO service_role;


--
-- Name: FUNCTION "cast"(val text, type_ regtype); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO postgres;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO dashboard_user;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO anon;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO authenticated;
GRANT ALL ON FUNCTION realtime."cast"(val text, type_ regtype) TO service_role;


--
-- Name: FUNCTION check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO postgres;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO anon;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO authenticated;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) TO service_role;


--
-- Name: FUNCTION check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO postgres;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO anon;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO authenticated;
GRANT ALL ON FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text, negate boolean) TO service_role;


--
-- Name: FUNCTION filters_hash(filters realtime.user_defined_filter[]); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) TO postgres;
GRANT ALL ON FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) TO anon;
GRANT ALL ON FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) TO authenticated;
GRANT ALL ON FUNCTION realtime.filters_hash(filters realtime.user_defined_filter[]) TO service_role;


--
-- Name: FUNCTION is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO postgres;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO anon;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO authenticated;
GRANT ALL ON FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) TO service_role;


--
-- Name: FUNCTION list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) TO postgres;
GRANT ALL ON FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) TO dashboard_user;


--
-- Name: FUNCTION list_changes_sync(publication name, slot_name name, max_changes integer, max_record_bytes integer); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.list_changes_sync(publication name, slot_name name, max_changes integer, max_record_bytes integer) TO postgres;
GRANT ALL ON FUNCTION realtime.list_changes_sync(publication name, slot_name name, max_changes integer, max_record_bytes integer) TO dashboard_user;


--
-- Name: FUNCTION quote_wal2json(entity regclass); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO postgres;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO anon;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO authenticated;
GRANT ALL ON FUNCTION realtime.quote_wal2json(entity regclass) TO service_role;


--
-- Name: FUNCTION send(payload jsonb, event text, topic text, private boolean); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean) TO postgres;
GRANT ALL ON FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean) TO dashboard_user;


--
-- Name: FUNCTION send_binary(payload bytea, event text, topic text, private boolean); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean) TO postgres;
GRANT ALL ON FUNCTION realtime.send_binary(payload bytea, event text, topic text, private boolean) TO dashboard_user;


--
-- Name: FUNCTION settled_changes(slot_name name, max_changes integer, VARIADIC opts text[]); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.settled_changes(slot_name name, max_changes integer, VARIADIC opts text[]) TO postgres;
GRANT ALL ON FUNCTION realtime.settled_changes(slot_name name, max_changes integer, VARIADIC opts text[]) TO dashboard_user;


--
-- Name: FUNCTION subscription_check_filters(); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO postgres;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO dashboard_user;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO anon;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO authenticated;
GRANT ALL ON FUNCTION realtime.subscription_check_filters() TO service_role;


--
-- Name: FUNCTION to_regrole(role_name text); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO postgres;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO dashboard_user;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO anon;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO authenticated;
GRANT ALL ON FUNCTION realtime.to_regrole(role_name text) TO service_role;


--
-- Name: FUNCTION topic(); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.topic() TO postgres;
GRANT ALL ON FUNCTION realtime.topic() TO dashboard_user;


--
-- Name: FUNCTION wal2json_escape_identifier(name text); Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON FUNCTION realtime.wal2json_escape_identifier(name text) TO postgres;
GRANT ALL ON FUNCTION realtime.wal2json_escape_identifier(name text) TO dashboard_user;


--
-- Name: FUNCTION delete_lifecycle_objects(object_ids uuid[]); Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

REVOKE ALL ON FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) FROM PUBLIC;
GRANT ALL ON FUNCTION storage.delete_lifecycle_objects(object_ids uuid[]) TO service_role;


--
-- Name: FUNCTION protect_active_lifecycle_states(); Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

REVOKE ALL ON FUNCTION storage.protect_active_lifecycle_states() FROM PUBLIC;


--
-- Name: FUNCTION reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean); Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

REVOKE ALL ON FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) FROM PUBLIC;
GRANT ALL ON FUNCTION storage.reconcile_lifecycle_state(target_bucket_id text, policy_changed boolean) TO service_role;


--
-- Name: FUNCTION wake_lifecycle_state(); Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

REVOKE ALL ON FUNCTION storage.wake_lifecycle_state() FROM PUBLIC;


--
-- Name: FUNCTION _crypto_aead_det_decrypt(message bytea, additional bytea, key_id bigint, context bytea, nonce bytea); Type: ACL; Schema: vault; Owner: supabase_admin
--

GRANT ALL ON FUNCTION vault._crypto_aead_det_decrypt(message bytea, additional bytea, key_id bigint, context bytea, nonce bytea) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION vault._crypto_aead_det_decrypt(message bytea, additional bytea, key_id bigint, context bytea, nonce bytea) TO service_role;


--
-- Name: FUNCTION create_secret(new_secret text, new_name text, new_description text, new_key_id uuid); Type: ACL; Schema: vault; Owner: supabase_admin
--

GRANT ALL ON FUNCTION vault.create_secret(new_secret text, new_name text, new_description text, new_key_id uuid) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION vault.create_secret(new_secret text, new_name text, new_description text, new_key_id uuid) TO service_role;


--
-- Name: FUNCTION update_secret(secret_id uuid, new_secret text, new_name text, new_description text, new_key_id uuid); Type: ACL; Schema: vault; Owner: supabase_admin
--

GRANT ALL ON FUNCTION vault.update_secret(secret_id uuid, new_secret text, new_name text, new_description text, new_key_id uuid) TO postgres WITH GRANT OPTION;
GRANT ALL ON FUNCTION vault.update_secret(secret_id uuid, new_secret text, new_name text, new_description text, new_key_id uuid) TO service_role;


--
-- Name: TABLE audit_log_entries; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.audit_log_entries TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.audit_log_entries TO postgres;
GRANT SELECT ON TABLE auth.audit_log_entries TO postgres WITH GRANT OPTION;


--
-- Name: TABLE custom_oauth_providers; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.custom_oauth_providers TO postgres;
GRANT ALL ON TABLE auth.custom_oauth_providers TO dashboard_user;


--
-- Name: TABLE flow_state; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.flow_state TO postgres;
GRANT SELECT ON TABLE auth.flow_state TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.flow_state TO dashboard_user;


--
-- Name: TABLE identities; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.identities TO postgres;
GRANT SELECT ON TABLE auth.identities TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.identities TO dashboard_user;


--
-- Name: TABLE instances; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.instances TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.instances TO postgres;
GRANT SELECT ON TABLE auth.instances TO postgres WITH GRANT OPTION;


--
-- Name: TABLE mfa_amr_claims; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.mfa_amr_claims TO postgres;
GRANT SELECT ON TABLE auth.mfa_amr_claims TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.mfa_amr_claims TO dashboard_user;


--
-- Name: TABLE mfa_challenges; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.mfa_challenges TO postgres;
GRANT SELECT ON TABLE auth.mfa_challenges TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.mfa_challenges TO dashboard_user;


--
-- Name: TABLE mfa_factors; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.mfa_factors TO postgres;
GRANT SELECT ON TABLE auth.mfa_factors TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.mfa_factors TO dashboard_user;


--
-- Name: TABLE mfa_recovery_code_sets; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.mfa_recovery_code_sets TO postgres;
GRANT ALL ON TABLE auth.mfa_recovery_code_sets TO dashboard_user;


--
-- Name: TABLE mfa_recovery_codes; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.mfa_recovery_codes TO postgres;
GRANT ALL ON TABLE auth.mfa_recovery_codes TO dashboard_user;


--
-- Name: TABLE oauth_authorizations; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.oauth_authorizations TO postgres;
GRANT ALL ON TABLE auth.oauth_authorizations TO dashboard_user;


--
-- Name: TABLE oauth_client_states; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.oauth_client_states TO postgres;
GRANT ALL ON TABLE auth.oauth_client_states TO dashboard_user;


--
-- Name: TABLE oauth_clients; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.oauth_clients TO postgres;
GRANT ALL ON TABLE auth.oauth_clients TO dashboard_user;


--
-- Name: TABLE oauth_consents; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.oauth_consents TO postgres;
GRANT ALL ON TABLE auth.oauth_consents TO dashboard_user;


--
-- Name: TABLE one_time_tokens; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.one_time_tokens TO postgres;
GRANT SELECT ON TABLE auth.one_time_tokens TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.one_time_tokens TO dashboard_user;


--
-- Name: TABLE refresh_tokens; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.refresh_tokens TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.refresh_tokens TO postgres;
GRANT SELECT ON TABLE auth.refresh_tokens TO postgres WITH GRANT OPTION;


--
-- Name: SEQUENCE refresh_tokens_id_seq; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON SEQUENCE auth.refresh_tokens_id_seq TO dashboard_user;
GRANT ALL ON SEQUENCE auth.refresh_tokens_id_seq TO postgres;


--
-- Name: TABLE saml_providers; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.saml_providers TO postgres;
GRANT SELECT ON TABLE auth.saml_providers TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.saml_providers TO dashboard_user;


--
-- Name: TABLE saml_relay_states; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.saml_relay_states TO postgres;
GRANT SELECT ON TABLE auth.saml_relay_states TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.saml_relay_states TO dashboard_user;


--
-- Name: TABLE schema_migrations; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT SELECT ON TABLE auth.schema_migrations TO postgres WITH GRANT OPTION;


--
-- Name: TABLE scim_tokens; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.scim_tokens TO postgres;
GRANT ALL ON TABLE auth.scim_tokens TO dashboard_user;


--
-- Name: TABLE scim_users; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.scim_users TO postgres;
GRANT ALL ON TABLE auth.scim_users TO dashboard_user;


--
-- Name: TABLE sessions; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.sessions TO postgres;
GRANT SELECT ON TABLE auth.sessions TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.sessions TO dashboard_user;


--
-- Name: TABLE sso_domains; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.sso_domains TO postgres;
GRANT SELECT ON TABLE auth.sso_domains TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.sso_domains TO dashboard_user;


--
-- Name: TABLE sso_providers; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.sso_providers TO postgres;
GRANT SELECT ON TABLE auth.sso_providers TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE auth.sso_providers TO dashboard_user;


--
-- Name: TABLE users; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.users TO dashboard_user;
GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE auth.users TO postgres;
GRANT SELECT ON TABLE auth.users TO postgres WITH GRANT OPTION;


--
-- Name: TABLE webauthn_challenges; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.webauthn_challenges TO postgres;
GRANT ALL ON TABLE auth.webauthn_challenges TO dashboard_user;


--
-- Name: TABLE webauthn_credentials; Type: ACL; Schema: auth; Owner: supabase_auth_admin
--

GRANT ALL ON TABLE auth.webauthn_credentials TO postgres;
GRANT ALL ON TABLE auth.webauthn_credentials TO dashboard_user;


--
-- Name: TABLE pg_stat_statements; Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON TABLE extensions.pg_stat_statements FROM postgres;
GRANT ALL ON TABLE extensions.pg_stat_statements TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE extensions.pg_stat_statements TO dashboard_user;


--
-- Name: TABLE pg_stat_statements_info; Type: ACL; Schema: extensions; Owner: postgres
--

REVOKE ALL ON TABLE extensions.pg_stat_statements_info FROM postgres;
GRANT ALL ON TABLE extensions.pg_stat_statements_info TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE extensions.pg_stat_statements_info TO dashboard_user;


--
-- Name: TABLE "AccountBoardColumn"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."AccountBoardColumn" TO anon;
GRANT ALL ON TABLE public."AccountBoardColumn" TO authenticated;
GRANT ALL ON TABLE public."AccountBoardColumn" TO service_role;


--
-- Name: TABLE "AccountBoardPlacement"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."AccountBoardPlacement" TO anon;
GRANT ALL ON TABLE public."AccountBoardPlacement" TO authenticated;
GRANT ALL ON TABLE public."AccountBoardPlacement" TO service_role;


--
-- Name: TABLE "Activity"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Activity" TO anon;
GRANT ALL ON TABLE public."Activity" TO authenticated;
GRANT ALL ON TABLE public."Activity" TO service_role;


--
-- Name: TABLE "AuditLog"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."AuditLog" TO anon;
GRANT ALL ON TABLE public."AuditLog" TO authenticated;
GRANT ALL ON TABLE public."AuditLog" TO service_role;


--
-- Name: TABLE "Company"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Company" TO anon;
GRANT ALL ON TABLE public."Company" TO authenticated;
GRANT ALL ON TABLE public."Company" TO service_role;


--
-- Name: SEQUENCE "Company_accountNumber_seq"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public."Company_accountNumber_seq" TO anon;
GRANT ALL ON SEQUENCE public."Company_accountNumber_seq" TO authenticated;
GRANT ALL ON SEQUENCE public."Company_accountNumber_seq" TO service_role;


--
-- Name: TABLE "Contact"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Contact" TO anon;
GRANT ALL ON TABLE public."Contact" TO authenticated;
GRANT ALL ON TABLE public."Contact" TO service_role;


--
-- Name: TABLE "Deal"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Deal" TO anon;
GRANT ALL ON TABLE public."Deal" TO authenticated;
GRANT ALL ON TABLE public."Deal" TO service_role;


--
-- Name: TABLE "Dealer"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Dealer" TO anon;
GRANT ALL ON TABLE public."Dealer" TO authenticated;
GRANT ALL ON TABLE public."Dealer" TO service_role;


--
-- Name: TABLE "FileAsset"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."FileAsset" TO anon;
GRANT ALL ON TABLE public."FileAsset" TO authenticated;
GRANT ALL ON TABLE public."FileAsset" TO service_role;


--
-- Name: TABLE "FollowUp"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."FollowUp" TO anon;
GRANT ALL ON TABLE public."FollowUp" TO authenticated;
GRANT ALL ON TABLE public."FollowUp" TO service_role;


--
-- Name: TABLE "IdempotencyRecord"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."IdempotencyRecord" TO anon;
GRANT ALL ON TABLE public."IdempotencyRecord" TO authenticated;
GRANT ALL ON TABLE public."IdempotencyRecord" TO service_role;


--
-- Name: TABLE "Integration"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Integration" TO anon;
GRANT ALL ON TABLE public."Integration" TO authenticated;
GRANT ALL ON TABLE public."Integration" TO service_role;


--
-- Name: TABLE "Lead"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Lead" TO anon;
GRANT ALL ON TABLE public."Lead" TO authenticated;
GRANT ALL ON TABLE public."Lead" TO service_role;


--
-- Name: TABLE "Meeting"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Meeting" TO anon;
GRANT ALL ON TABLE public."Meeting" TO authenticated;
GRANT ALL ON TABLE public."Meeting" TO service_role;


--
-- Name: TABLE "MeetingReminder"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."MeetingReminder" TO anon;
GRANT ALL ON TABLE public."MeetingReminder" TO authenticated;
GRANT ALL ON TABLE public."MeetingReminder" TO service_role;


--
-- Name: TABLE "Note"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Note" TO anon;
GRANT ALL ON TABLE public."Note" TO authenticated;
GRANT ALL ON TABLE public."Note" TO service_role;


--
-- Name: TABLE "NoteActivity"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."NoteActivity" TO anon;
GRANT ALL ON TABLE public."NoteActivity" TO authenticated;
GRANT ALL ON TABLE public."NoteActivity" TO service_role;


--
-- Name: TABLE "Permission"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Permission" TO anon;
GRANT ALL ON TABLE public."Permission" TO authenticated;
GRANT ALL ON TABLE public."Permission" TO service_role;


--
-- Name: TABLE "Pipeline"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Pipeline" TO anon;
GRANT ALL ON TABLE public."Pipeline" TO authenticated;
GRANT ALL ON TABLE public."Pipeline" TO service_role;


--
-- Name: TABLE "PipelineStage"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."PipelineStage" TO anon;
GRANT ALL ON TABLE public."PipelineStage" TO authenticated;
GRANT ALL ON TABLE public."PipelineStage" TO service_role;


--
-- Name: TABLE "Product"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Product" TO anon;
GRANT ALL ON TABLE public."Product" TO authenticated;
GRANT ALL ON TABLE public."Product" TO service_role;


--
-- Name: TABLE "ProductVariant"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."ProductVariant" TO anon;
GRANT ALL ON TABLE public."ProductVariant" TO authenticated;
GRANT ALL ON TABLE public."ProductVariant" TO service_role;


--
-- Name: TABLE "Report"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Report" TO anon;
GRANT ALL ON TABLE public."Report" TO authenticated;
GRANT ALL ON TABLE public."Report" TO service_role;


--
-- Name: TABLE "Role"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Role" TO anon;
GRANT ALL ON TABLE public."Role" TO authenticated;
GRANT ALL ON TABLE public."Role" TO service_role;


--
-- Name: TABLE "RolePermission"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."RolePermission" TO anon;
GRANT ALL ON TABLE public."RolePermission" TO authenticated;
GRANT ALL ON TABLE public."RolePermission" TO service_role;


--
-- Name: TABLE "Segment"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Segment" TO anon;
GRANT ALL ON TABLE public."Segment" TO authenticated;
GRANT ALL ON TABLE public."Segment" TO service_role;


--
-- Name: TABLE "Setting"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Setting" TO anon;
GRANT ALL ON TABLE public."Setting" TO authenticated;
GRANT ALL ON TABLE public."Setting" TO service_role;


--
-- Name: TABLE "Task"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Task" TO anon;
GRANT ALL ON TABLE public."Task" TO authenticated;
GRANT ALL ON TABLE public."Task" TO service_role;


--
-- Name: TABLE "User"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."User" TO anon;
GRANT ALL ON TABLE public."User" TO authenticated;
GRANT ALL ON TABLE public."User" TO service_role;


--
-- Name: TABLE "UserRole"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."UserRole" TO anon;
GRANT ALL ON TABLE public."UserRole" TO authenticated;
GRANT ALL ON TABLE public."UserRole" TO service_role;


--
-- Name: TABLE "Visit"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."Visit" TO anon;
GRANT ALL ON TABLE public."Visit" TO authenticated;
GRANT ALL ON TABLE public."Visit" TO service_role;


--
-- Name: TABLE _prisma_migrations; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public._prisma_migrations TO anon;
GRANT ALL ON TABLE public._prisma_migrations TO authenticated;
GRANT ALL ON TABLE public._prisma_migrations TO service_role;


--
-- Name: TABLE messages; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE realtime.messages TO postgres;
GRANT SELECT,INSERT ON TABLE realtime.messages TO postgres WITH GRANT OPTION;
GRANT ALL ON TABLE realtime.messages TO dashboard_user;
GRANT SELECT,INSERT,UPDATE ON TABLE realtime.messages TO anon;
GRANT SELECT,INSERT,UPDATE ON TABLE realtime.messages TO authenticated;
GRANT SELECT,INSERT,UPDATE ON TABLE realtime.messages TO service_role;


--
-- Name: TABLE subscription; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON TABLE realtime.subscription TO postgres;
GRANT ALL ON TABLE realtime.subscription TO dashboard_user;
GRANT SELECT ON TABLE realtime.subscription TO anon;
GRANT SELECT ON TABLE realtime.subscription TO authenticated;
GRANT SELECT ON TABLE realtime.subscription TO service_role;


--
-- Name: SEQUENCE subscription_id_seq; Type: ACL; Schema: realtime; Owner: supabase_realtime_admin
--

GRANT ALL ON SEQUENCE realtime.subscription_id_seq TO postgres;
GRANT ALL ON SEQUENCE realtime.subscription_id_seq TO dashboard_user;
GRANT USAGE ON SEQUENCE realtime.subscription_id_seq TO anon;
GRANT USAGE ON SEQUENCE realtime.subscription_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE realtime.subscription_id_seq TO service_role;


--
-- Name: TABLE bucket_lifecycle_states; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.bucket_lifecycle_states TO service_role;
GRANT SELECT ON TABLE storage.bucket_lifecycle_states TO postgres;


--
-- Name: TABLE buckets; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

REVOKE ALL ON TABLE storage.buckets FROM supabase_storage_admin;
GRANT ALL ON TABLE storage.buckets TO supabase_storage_admin WITH GRANT OPTION;
GRANT ALL ON TABLE storage.buckets TO service_role;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets TO anon;
GRANT ALL ON TABLE storage.buckets TO postgres WITH GRANT OPTION;


--
-- Name: TABLE buckets_analytics; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.buckets_analytics TO service_role;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets_analytics TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.buckets_analytics TO anon;


--
-- Name: TABLE buckets_vectors; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT SELECT ON TABLE storage.buckets_vectors TO service_role;
GRANT SELECT ON TABLE storage.buckets_vectors TO anon;
GRANT SELECT ON TABLE storage.buckets_vectors TO authenticated;


--
-- Name: TABLE lifecycle_abandoned_artifacts; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.lifecycle_abandoned_artifacts TO service_role;
GRANT SELECT ON TABLE storage.lifecycle_abandoned_artifacts TO postgres;


--
-- Name: TABLE objects; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

REVOKE ALL ON TABLE storage.objects FROM supabase_storage_admin;
GRANT ALL ON TABLE storage.objects TO supabase_storage_admin WITH GRANT OPTION;
GRANT ALL ON TABLE storage.objects TO service_role;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.objects TO authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE storage.objects TO anon;
GRANT ALL ON TABLE storage.objects TO postgres WITH GRANT OPTION;


--
-- Name: TABLE s3_multipart_uploads; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.s3_multipart_uploads TO service_role;
GRANT SELECT ON TABLE storage.s3_multipart_uploads TO authenticated;
GRANT SELECT ON TABLE storage.s3_multipart_uploads TO anon;


--
-- Name: TABLE s3_multipart_uploads_parts; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT ALL ON TABLE storage.s3_multipart_uploads_parts TO service_role;
GRANT SELECT ON TABLE storage.s3_multipart_uploads_parts TO authenticated;
GRANT SELECT ON TABLE storage.s3_multipart_uploads_parts TO anon;


--
-- Name: TABLE vector_indexes; Type: ACL; Schema: storage; Owner: supabase_storage_admin
--

GRANT SELECT ON TABLE storage.vector_indexes TO service_role;
GRANT SELECT ON TABLE storage.vector_indexes TO anon;
GRANT SELECT ON TABLE storage.vector_indexes TO authenticated;


--
-- Name: TABLE secrets; Type: ACL; Schema: vault; Owner: supabase_admin
--

GRANT SELECT,REFERENCES,DELETE,TRUNCATE ON TABLE vault.secrets TO postgres WITH GRANT OPTION;
GRANT SELECT,DELETE ON TABLE vault.secrets TO service_role;


--
-- Name: TABLE decrypted_secrets; Type: ACL; Schema: vault; Owner: supabase_admin
--

GRANT SELECT,REFERENCES,DELETE,TRUNCATE ON TABLE vault.decrypted_secrets TO postgres WITH GRANT OPTION;
GRANT SELECT,DELETE ON TABLE vault.decrypted_secrets TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: auth; Owner: supabase_auth_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON SEQUENCES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: auth; Owner: supabase_auth_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON FUNCTIONS TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: auth; Owner: supabase_auth_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_auth_admin IN SCHEMA auth GRANT ALL ON TABLES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: extensions; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA extensions GRANT ALL ON SEQUENCES TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: extensions; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA extensions GRANT ALL ON FUNCTIONS TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: extensions; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA extensions GRANT ALL ON TABLES TO postgres WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: graphql; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: graphql; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: graphql; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: graphql_public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: graphql_public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: graphql_public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA graphql_public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: realtime; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON SEQUENCES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: realtime; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON FUNCTIONS TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: realtime; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT SELECT,INSERT ON TABLES TO postgres WITH GRANT OPTION;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA realtime GRANT ALL ON TABLES TO dashboard_user;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: storage; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: storage; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: storage; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA storage GRANT ALL ON TABLES TO service_role;


--
-- Name: issue_graphql_placeholder; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER issue_graphql_placeholder ON sql_drop
         WHEN TAG IN ('DROP EXTENSION')
   EXECUTE FUNCTION extensions.set_graphql_placeholder();


ALTER EVENT TRIGGER issue_graphql_placeholder OWNER TO supabase_admin;

--
-- Name: issue_pg_cron_access; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER issue_pg_cron_access ON ddl_command_end
         WHEN TAG IN ('CREATE EXTENSION')
   EXECUTE FUNCTION extensions.grant_pg_cron_access();


ALTER EVENT TRIGGER issue_pg_cron_access OWNER TO supabase_admin;

--
-- Name: issue_pg_graphql_access; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER issue_pg_graphql_access ON ddl_command_end
         WHEN TAG IN ('CREATE EXTENSION')
   EXECUTE FUNCTION extensions.grant_pg_graphql_access();


ALTER EVENT TRIGGER issue_pg_graphql_access OWNER TO supabase_admin;

--
-- Name: issue_pg_net_access; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER issue_pg_net_access ON ddl_command_end
         WHEN TAG IN ('CREATE EXTENSION')
   EXECUTE FUNCTION extensions.grant_pg_net_access();


ALTER EVENT TRIGGER issue_pg_net_access OWNER TO supabase_admin;

--
-- Name: pgrst_ddl_watch; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER pgrst_ddl_watch ON ddl_command_end
   EXECUTE FUNCTION extensions.pgrst_ddl_watch();


ALTER EVENT TRIGGER pgrst_ddl_watch OWNER TO supabase_admin;

--
-- Name: pgrst_drop_watch; Type: EVENT TRIGGER; Schema: -; Owner: supabase_admin
--

CREATE EVENT TRIGGER pgrst_drop_watch ON sql_drop
   EXECUTE FUNCTION extensions.pgrst_drop_watch();


ALTER EVENT TRIGGER pgrst_drop_watch OWNER TO supabase_admin;

--
-- PostgreSQL database dump complete
--

\unrestrict KoC0nnv15HaAqaiOhQ8Px1LCQsCb6zjPmG2CSQGa07xgRjpqQzhy5ghxoZb7rcx

