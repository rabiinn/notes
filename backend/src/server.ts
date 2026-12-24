import app from "./app.ts";
import { env } from "./config/env.ts";

app.listen(env.PORT, env.HOST, () => {
  console.log(`Server running on ${env.HOST}:${env.PORT}`);
});
