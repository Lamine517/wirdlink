-- Administrative test execution only. All synthetic users/content are rolled back.
begin;
select set_config('wirdlink.owner',gen_random_uuid()::text,true);
select set_config('wirdlink.guest',gen_random_uuid()::text,true);
select set_config('wirdlink.admin',gen_random_uuid()::text,true);
select set_config('wirdlink.wird',gen_random_uuid()::text,true);
select set_config('wirdlink.secret',gen_random_uuid()::text,true);
insert into auth.users(id,aud,role,is_anonymous) values
(current_setting('wirdlink.owner')::uuid,'authenticated','authenticated',false),
(current_setting('wirdlink.admin')::uuid,'authenticated','authenticated',false),
(current_setting('wirdlink.guest')::uuid,'authenticated','authenticated',true);
insert into wirdlink_private.admins(user_id) values(current_setting('wirdlink.admin')::uuid);
insert into public.wirds(id,owner_id,request_id,title,target,recurrence,start_date,visibility) values
(current_setting('wirdlink.wird')::uuid,current_setting('wirdlink.owner')::uuid,gen_random_uuid(),'Reported',100,'Une fois',current_date,'public'),
(current_setting('wirdlink.secret')::uuid,current_setting('wirdlink.owner')::uuid,gen_random_uuid(),'Secret title',100,'Une fois',current_date,'private');
insert into public.wirds(id,owner_id,request_id,title,target,recurrence,start_date,visibility)
select gen_random_uuid(),current_setting('wirdlink.owner')::uuid,gen_random_uuid(),'Limit '||n,100,'Une fois',current_date,'public' from generate_series(1,10) n;
set local role authenticated;
select set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('wirdlink.guest'),'role','authenticated','is_anonymous',true)::text,true);
do $$ declare target uuid:=current_setting('wirdlink.wird')::uuid; begin
 perform public.report_wird(target,'money','Demande un transfert');
 perform public.report_wird(target,'other','Second avis');
 begin perform public.report_wird(target,'other','  '); raise exception 'Empty other allowed'; exception when invalid_parameter_value then null; end;
 begin perform public.report_wird(target,'unknown',''); raise exception 'Unknown reason allowed'; exception when invalid_parameter_value then null; end;
 begin perform public.report_wird(target,'money',repeat('a',501)); raise exception 'Long message allowed'; exception when invalid_parameter_value then null; end;
 begin perform public.report_wird(current_setting('wirdlink.secret')::uuid,'money',''); raise exception 'Unreadable wird reported'; exception when insufficient_privilege then null; end;
 begin perform public.admin_wirds(); raise exception 'Guest read reports'; exception when insufficient_privilege then null; end;
 begin perform public.admin_close_reports(target); raise exception 'Guest closed reports'; exception when insufficient_privilege then null; end;
 begin perform * from wirdlink_private.wird_reports; raise exception 'Guest read the table'; exception when insufficient_privilege then null; end;
end $$;
do $$ declare item record; blocked boolean:=false; begin
 for item in select id from public.wirds where title like 'Limit %' loop
  begin perform public.report_wird(item.id,'money','');
  exception when raise_exception then if sqlerrm<>'rate_limited' then raise; end if; blocked:=true; end;
 end loop;
 if not blocked then raise exception 'Daily limit missing'; end if;
end $$;
select set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('wirdlink.owner'),'role','authenticated','is_anonymous',false)::text,true);
do $$ begin
 perform public.report_wird(current_setting('wirdlink.wird')::uuid,'money','');
 raise exception 'Owner reported own wird'; exception when insufficient_privilege then null;
end $$;
select set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('wirdlink.admin'),'role','authenticated','is_anonymous',false)::text,true);
do $$ declare item jsonb; begin
 select value into item from jsonb_array_elements(public.admin_wirds()) where value->>'id'=current_setting('wirdlink.wird');
 if (item->>'reportCount')::int<>1 or item->'reports'->0->>'message'<>'Second avis' then raise exception 'Report not replaced: %',item; end if;
 if item::text like '%'||current_setting('wirdlink.guest')||'%' then raise exception 'Reporter leaked'; end if;
 perform public.admin_close_reports(current_setting('wirdlink.wird')::uuid);
 select value into item from jsonb_array_elements(public.admin_wirds()) where value->>'id'=current_setting('wirdlink.wird');
 if (item->>'reportCount')::int<>0 then raise exception 'Report still open'; end if;
end $$;
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin
 perform public.report_wird(current_setting('wirdlink.wird')::uuid,'money','');
 raise exception 'Visitor without session reported'; exception when insufficient_privilege then null;
end $$;
rollback;
select 'Wird report rights, limit, privacy and closing checks passed; fixtures rolled back.' as result;
