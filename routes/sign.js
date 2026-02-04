const bodyParser = require('body-parser');
const express = require('express');
const bcrypt = require('bcrypt');

var router = express.Router();

var database = require('../database');

router.use(bodyParser.urlencoded());
router.use(bodyParser.json());

router.get('/', function (req, res) {
  database.query('SELECT * FROM dept', function (error, data) {
    if (error) {
      res.status(500).json({ message: 'Error loading departments' });
      return;
    }
    res.json({ departments: data });
  });
});

router.get('/get_data', function (request, response) {
  var type = request.query.type;
  var search_query = request.query.parent_value;

  if (type === 'load_section') {
    var query = 'SELECT section_id, section_name FROM section WHERE dept_id = $1';

    database.query(query, [Number(search_query)], function (error, data) {
      if (error) {
        response.status(500).json({ message: 'Error loading sections' });
        return;
      }
      var data_arr = data.map(row => row.section_name);
      response.json(data_arr);
    });
  } else {
    response.status(400).json({ message: 'Invalid request' });
  }
});

router.post('/fetch', function (req, res) {
  var sapid = req.body.sapid;
  var name = req.body.name;
  var password = req.body.password;
  var role = req.body.role;
  var dept_id = req.body.dept;
  var section_name = req.body.section;

  var sectionQuery = 'SELECT section_id FROM section WHERE section_name = $1';

  database.query(sectionQuery, [section_name], async function (sectionError, sectionResult) {
    if (sectionError) {
      console.error(sectionError);
      res.status(500).json({ message: 'Error adding user.' });
      return;
    }

    if (sectionResult.length === 0) {
      console.error('Section not found.');
      res.status(500).json({ message: 'Error adding user: Section not found.' });
      return;
    }
    var section_id = sectionResult[0].section_id;

    let passwordHash = '';
    try {
      passwordHash = await bcrypt.hash(password, 12);
    } catch (hashError) {
      console.error(hashError);
      res.status(500).json({ message: 'Error securing user credentials.' });
      return;
    }

    var query = `INSERT INTO user_id (created_dt, name, password, role, dept_id, sec_id, sapid)
      VALUES (CURRENT_TIMESTAMP, $1, $2, $3, $4, $5, $6)`;

    database.query(query, [name, passwordHash, role, dept_id, section_id, sapid], function (error) {
      if (error) {
        console.error(error);
        res.status(500).json({ message: 'Error adding user.' });
      } else {
        res.status(200).json({ message: 'User added successfully.' });
      }
    });
  });
});

module.exports = router;
