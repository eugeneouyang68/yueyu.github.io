const http = require('http');
const fs = require('fs');
const path = require('path');

const port = 3002;

// 映射文件扩展名到MIME类型
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.woff': 'application/font-woff',
  '.ttf': 'application/font-ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.otf': 'application/font-otf',
  '.wasm': 'application/wasm'
};

const server = http.createServer((req, res) => {
  console.log(`接收到请求: ${req.url}`);
  
  // 解析请求路径
  let filePath = '.' + req.url;
  if (filePath === './') {
    filePath = './index.html';
  }

  // 确定文件扩展名
  const extname = String(path.extname(filePath)).toLowerCase();
  
  // 获取MIME类型
  const contentType = mimeTypes[extname] || 'application/octet-stream';

  // 读取文件
  fs.readFile(path.join(__dirname, filePath), (error, content) => {
    if (error) {
      if(error.code == 'ENOENT'){
        console.log(`文件不存在: ${filePath}，返回index.html`);
        // 文件不存在，返回index.html（用于单页应用的路由）
        fs.readFile(path.join(__dirname, 'index.html'), (error, content) => {
          if (error) {
            console.error(`读取index.html失败: ${error.message}`);
            res.writeHead(500);
            res.end('服务器错误: 无法读取index.html');
            return;
          }
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(content, 'utf-8');
        });
      } else {
        // 服务器错误
        console.error(`服务器错误: ${error.message}`);
        res.writeHead(500);
        res.end('服务器错误: ' + error.code);
      }
    } else {
      // 文件存在，返回文件内容
      console.log(`返回文件: ${filePath}，类型: ${contentType}`);
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

// 处理服务器错误
server.on('error', (error) => {
  console.error(`服务器错误: ${error.message}`);
  if (error.code === 'EADDRINUSE') {
    console.error(`端口 ${port} 已被占用`);
  }
});

// 启动服务器
server.listen(port, '0.0.0.0', () => {
  console.log(`服务器运行在 http://0.0.0.0:${port}`);
  console.log(`本地访问: http://localhost:${port}`);
  console.log('服务器已启动，按 Ctrl+C 停止');
});

// 处理SIGINT信号（Ctrl+C）
process.on('SIGINT', () => {
  console.log('正在停止服务器...');
  server.close(() => {
    console.log('服务器已停止');
    process.exit(0);
  });
});

// 防止进程意外退出
process.on('uncaughtException', (error) => {
  console.error(`未捕获的异常: ${error.message}`);
  console.error(error.stack);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error(`未处理的Promise拒绝: ${reason}`);
});
