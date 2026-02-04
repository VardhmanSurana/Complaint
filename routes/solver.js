const bodyParser = require('body-parser');
const express = require('express');

var router = express.Router();

var database = require('../database');

router.use(bodyParser.urlencoded());
router.use(bodyParser.json());

router.get('/', function(req, res){
  var sapid = req.session.sapid;
  var dept_id = req.session.dept_id;
  var role = req.session.Role;
  if (typeof sapid === 'undefined'){
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  var complainSearchQuery = 'SELECT * FROM complaint_master';

  database.query(complainSearchQuery, function (error, complaintResult) {
    if (error) {
      console.error(error);
      res.status(500).json({ message: 'Error searching for complaint.' });
      return;
    }

    var deptQuery = 'SELECT * FROM dept';
    database.query(deptQuery, function (error, deptData) {
      if (error) {
        console.error(error);
        res.status(500).json({ message: 'Error searching for complaint.' });
        return;
      }

      var query = `SELECT DISTINCT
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
      where c.created_by != $1
      AND cm.dept_id = $2
      AND c.status = 'In Process';
      `;
      database.query(query, [sapid, dept_id], function (error, data) {
        if (error) {
          console.error(error);
          res.status(500).json({ message: 'Error searching for complaint.' });
          return;
        }

        res.json({
          complaints: data,
          complaintOptions: complaintResult,
          departments: deptData,
          role: role
        });
      });
    });
  });
});

router.post('/review/:complaint_id', function(req, res){
  var complaint_id = req.params.complaint_id;
  var review = req.body.view;

  if (!req.session.sapid) {
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  var query = `UPDATE complaint SET
    review = $1
    where complaint_id = $2`;
  database.query(query, [review, complaint_id], function (error) {
    if (error) {
      console.error(error);
      res.status(500).json({ message: 'Error adding review.' });
    } else {
      res.json({ message: 'Review updated.' });
    }
  });
});

router.post('/edit/:complaint_id', function(req, res){
  var complaint_id = req.params.complaint_id;
  var sapid = req.session.sapid;

  if (!sapid) {
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  var query = `UPDATE complaint SET
    status = 'Solved',
    solver = $1,
    resolve_dt = CURRENT_DATE
    where complaint_id = $2`;

  database.query(query, [sapid, complaint_id], function (error) {
    if (error) {
      console.error(error);
      res.status(500).json({ message: 'Error updating complaint.' });
    } else {
      const query1 = 'INSERT INTO history (complaint_id, sapid, type) VALUES ($1, $2, $3)';
      database.query(query1, [complaint_id, sapid, 'Reviewed'], function (historyError) {
        if (historyError) {
          console.error(historyError);
          res.status(500).json({ message: 'Error logging history.' });
        } else {
          res.json({ message: 'Complaint marked as solved.' });
        }
      });
    }
  });
});

module.exports = router;
