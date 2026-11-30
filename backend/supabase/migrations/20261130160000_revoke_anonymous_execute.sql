-- El privilegio por defecto de public seguía permitiendo que anon ejecutara
-- funciones de pedidos, pagos, inventario y conversaciones. El catálogo
-- público conserva las concesiones explícitas de 20261130130100.

revoke all on function private.conversation_transition_allowed(text, text) from public, anon;
revoke all on function private.enforce_conversation_transition() from public, anon;
revoke all on function private.has_permission(text) from public, anon;
revoke all on function private.prevent_unprivileged_role_grant() from public, anon;
revoke all on function private.set_updated_at() from public, anon;

revoke all on function public.add_to_cart(uuid, numeric) from public, anon;
revoke all on function public.append_assistant_message(uuid, uuid, text, text, boolean) from public, anon;
revoke all on function public.calculate_cart_total() from public, anon;
revoke all on function public.cancel_order(uuid) from public, anon;
revoke all on function public.cancel_pending_operation(uuid) from public, anon;
revoke all on function public.claim_conversation(uuid) from public, anon;
revoke all on function public.commercial_snapshot() from public, anon;
revoke all on function public.commercial_summary() from public, anon;
revoke all on function public.confirm_pending_operation(uuid) from public, anon;
revoke all on function public.fulfill_order(uuid) from public, anon;
revoke all on function public.get_order_status(uuid) from public, anon;
revoke all on function public.list_attention_queue() from public, anon;
revoke all on function public.open_conversation() from public, anon;
revoke all on function public.place_order(text) from public, anon;
revoke all on function public.post_customer_message(uuid, text) from public, anon;
revoke all on function public.post_staff_message(uuid, text) from public, anon;
revoke all on function public.prepare_cart_addition(uuid, numeric) from public, anon;
revoke all on function public.record_counter_sale(uuid, uuid, numeric, text) from public, anon;
revoke all on function public.record_inventory_movement(uuid, numeric, text, text, numeric) from public, anon;
revoke all on function public.record_tool_execution(uuid, uuid, text, text, text) from public, anon;
revoke all on function public.report_payment(uuid, text, text) from public, anon;
revoke all on function public.request_availability(uuid, numeric, text) from public, anon;
revoke all on function public.request_handoff(uuid, text, text) from public, anon;
revoke all on function public.resolve_conversation(uuid) from public, anon;
revoke all on function public.resume_ai(uuid) from public, anon;
revoke all on function public.review_payment(uuid, text) from public, anon;
revoke all on function public.search_knowledge_text(text) from public, anon;
revoke all on function public.set_employee_role(uuid, boolean) from public, anon;
revoke all on function public.update_cart_item(uuid, numeric) from public, anon;

grant execute on function private.has_permission(text) to authenticated;
