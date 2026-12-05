export default {
  async fetch(request, env, ctx): Promise<Response> {
    return new Response(env.chatId)
  }
} satisfies ExportedHandler<Env>
