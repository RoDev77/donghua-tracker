module.exports = (req, res) => {
  res.writeHead(302, { Location: '/?test=1' });
  res.end();
};
