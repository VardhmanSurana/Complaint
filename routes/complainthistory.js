const bodyParser = require('body-parser');
const express = require('express');

var router = express.Router();

var database = require('../database');

router.use(bodyParser.urlencoded());
router.use(bodyParser.json());

router.get('/', function(req, res){
  var sapid = req.session.sapid;
  if (typeof sapid === 'undefined'){
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  const query = `SELECT DISTINCT
    cm.*,
    c.*,
    d.dept_name,
    to_char(c.created_dt, 'Dy Mon DD YYYY HH24:MI:SS') AS formatted_created_dt,
    ui.name,
    ui.sapid
  FROM
    complaint_master cm
  JOIN
    complaint c ON cm.id = c.item
  JOIN
    dept d ON d.dept_id = cm.dept_id
  JOIN
    user_id ui ON ui.sapid = c.created_by
    where c.created_by = $1;
  `;
  database.query(query, [sapid], function (error, data) {
    if (error) {
      console.error(error);
      res.status(500).json({ message: 'Error searching for complaint.' });
      return;
    }

    res.json({ complaints: data });
  });
});

router.post('/show', function(req, res){
  const complaint_id= req.body.complaint_id;
  const query = `SELECT DISTINCT
    cm.*,
    c.*,
    d.dept_name,
    h.*,
    to_char(c.created_dt, 'Dy Mon DD YYYY HH24:MI:SS') AS formatted_created_dt,
    ui.name,
    ui.sapid
  FROM
    complaint_master cm
  JOIN
    complaint c ON cm.id = c.item
  JOIN
    dept d ON d.dept_id = cm.dept_id
  JOIN
    user_id ui ON ui.sapid = c.created_by
  JOIN
    history h ON h.complaint_id = c.complaint_id
  WHERE
    h.complaint_id = $1
  `;

  database.query(query, [complaint_id], function(error, data){
    if (error) {
      console.error(error);
      res.status(500).json({ message: 'Error searching for complaint.' });
      return;
    }

    res.json({ complaints: data });
  });
});

module.exports = router;
