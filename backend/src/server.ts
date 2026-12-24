import "dotenv/config";
import app from "./app.ts";

const PORT = Number(process.env.PORT ?? 3000);

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Server running on port ${PORT}`);
});
