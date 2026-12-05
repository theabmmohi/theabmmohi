export default {
  async fetch(request, env, ctx): Promise<Response> {
    return new Response(env.turnstileSecret)
  }
} satisfies ExportedHandler<Env>
