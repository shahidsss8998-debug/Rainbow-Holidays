const http = require('http');
http.get('http://localhost:5000/api/packages', (res) => {
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    console.log('STATUS', res.statusCode);
    console.log(body);
  });
}).on('error', (err) => {
  console.error('ERROR', err.message);
});
