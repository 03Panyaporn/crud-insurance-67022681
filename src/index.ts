import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import insuranceRoutes from './insurance/index.js'
import db from './db/index.js'

const app = new Hono()

app.route('/api/insurance', insuranceRoutes)


app.get('/', (c) => {
  return c.text('Hello Hono!')
})

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
