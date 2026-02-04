const bodyParser = require('body-parser');
const express = require('express');

var router = express.Router();

var database = require('../database');

router.use(bodyParser.urlencoded());
router.use(bodyParser.json());

router.get('/', function(req, res){
  var name = req.session.name;
  if (typeof name === 'undefined'){
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  var query = 'SELECT * from user_id WHERE name = $1';
  database.query(query, [name], function(error, data){
    if (error) {
      res.status(500).json({ message: 'Error fetching user' });
      return;
    }
    if (!data.length) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const user = data[0];
    res.json({
      name: user.name,
      role: user.role || user.Role,
      dept_id: user.dept_id
    });
  });
});

module.exports = router;
