const bodyParser = require('body-parser');
const express = require('express');
const bcrypt = require('bcrypt');

var router = express.Router();

var database = require('../database');

router.use(bodyParser.urlencoded());
router.use(bodyParser.json());

router.get('/session', function(req, res) {
  if (!req.session || !req.session.sapid) {
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  res.json({
    name: req.session.name,
    dept_id: req.session.dept_id,
    role: req.session.Role,
    sapid: req.session.sapid
  });
});

router.post('/login', function(request, response){
  var sapid = request.body.name;
  var password = request.body.password;

  if (!sapid || !password) {
    response.status(400).json({ message: 'Please enter SAPID and Password details' });
    return;
  }

  var query = 'SELECT * FROM user_id WHERE sapid = $1';

  database.query(query, [sapid], async function(error, data){
    if (error) {
      response.status(500).json({ message: 'Error checking credentials' });
      return;
    }

    if (data.length > 0)
    {
      var user = data[0];
      try {
        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch)
        {
          request.session.name = user.name;
          request.session.dept_id = user.dept_id;
          request.session.Role = user.role || user.Role;
          request.session.sapid = user.sapid;

          response.json({
            message: 'Login successful',
            user: {
              name: user.name,
              dept_id: user.dept_id,
              role: user.role || user.Role,
              sapid: user.sapid
            }
          });
          return;
        }
      } catch (hashError) {
        response.status(500).json({ message: 'Error checking credentials' });
        return;
      }

      response.status(401).json({ message: 'Incorrect password' });
      return;
    }

    response.status(401).json({ message: 'Incorrect SAPID' });
  });
});

router.post('/logout', function(request, response){
  request.session.destroy();
  response.json({ message: 'Logged out' });
});

module.exports = router;
