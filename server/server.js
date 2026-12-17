require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CodeRecall API chạy tại http://localhost:${PORT}/api/v1/health`);
});
