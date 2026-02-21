import { createApp } from "./app";
import { createDatabase } from "./infrastructure/db";

const db = createDatabase();
const app = createApp(db);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
