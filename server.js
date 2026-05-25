const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// 根路由，打开首页
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 文生图接口
app.post('/api/generate', async (req, res) => {
  try {
    const { apiKey, prompt } = req.body;
    if (!apiKey || !prompt) {
      return res.json({ code: -1, msg: '请填写API Key和描述词' });
    }

    const result = await axios.post(
      'https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis',
      {
        model: "qwen-text2image-xl",
        input: { prompt },
        parameters: { size: "1024*1024" }
      },
      {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        }
      }
    );

    res.json(result.data);
  } catch (err) {
    const msg = err.response?.data?.message || '请求失败';
    res.json({ code: -1, msg });
  }
});

app.listen(port, () => {
  console.log('服务启动成功');
});