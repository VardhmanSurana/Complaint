const bodyParser = require('body-parser');
const express = require('express');

var router = express.Router();

var database = require('../database');

router.use(bodyParser.urlencoded());
router.use(bodyParser.json());

router.get('/', function(req, res){
  var name = req.session.name;
  var role = req.session.Role;
  var sapid = req.session.sapid;
  if (typeof name === 'undefined'){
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
      where c.created_by = $1;
      `;
      database.query(query, [sapid], function (error, data) {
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

router.get('/get_data1', function (request, response) {
  var type = request.query.type;
  var search_query = request.query.parent_value;

  if (type === 'load_complaint') {
    var query5 = 'SELECT id, complaint FROM complaint_master WHERE dept_id = $1';
    database.query(query5, [Number(search_query)], function (error, data) {
      if (error) {
        response.status(500).json({ message: 'Error loading complaints' });
        return;
      }
      response.json(data.map(row => row));
    });
  } else {
    response.status(400).json({ message: 'Invalid request' });
  }
});

router.post('/add_complaint', function (req, res) {
  const complaint = req.body.Complaint;
  const sapid = req.session.sapid;
  const explain = req.body.explain;

  if (!sapid) {
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  const query = `INSERT INTO complaint (issue_detail, item, status, resolve_dt, created_by, created_dt, modify_dt)
    VALUES ($1, $2, 'In Process', NULL, $3, CURRENT_TIMESTAMP, NULL)
    RETURNING complaint_id;`;

  database.query(query, [explain, complaint, sapid], function (error, data, result) {
    if (error) {
      console.error(error);
      res.status(500).json({ message: 'Error adding complaint.' });
    } else {
      const con = result.rows[0].complaint_id;
      const query1 = 'INSERT INTO history (complaint_id, sapid, type) VALUES ($1, $2, $3)';
      database.query(query1, [con, sapid, 'Created'], function (historyError) {
        if (historyError) {
          console.error(historyError);
          res.status(500).json({ message: 'Error logging history.' });
        } else {
          res.json({ message: 'Complaint added successfully.' });
        }
      });
    }
  });
});

router.post('/edit/:complaint_id', function(req, res){
  var complaint = req.body.Complaint;
  var explain = req.body.explain;
  var complaint_id = req.params.complaint_id;
  var sapid = req.session.sapid;

  if (!sapid) {
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  var query = `UPDATE complaint SET issue_detail= $1,
    item = $2,
    modify_dt = CURRENT_DATE
    where complaint_id = $3`;

  database.query(query, [explain, complaint, complaint_id], function (error) {
    if (error) {
      console.error(error);
      res.status(500).json({ message: 'Error updating complaint.' });
    } else {
      const query1 = 'INSERT INTO history (complaint_id, sapid, type) VALUES ($1, $2, $3)';
      database.query(query1, [complaint_id, sapid, 'Edited'], function (historyError) {
        if (historyError) {
          console.error(historyError);
          res.status(500).json({ message: 'Error logging history.' });
        } else {
          res.json({ message: 'Complaint updated successfully.' });
        }
      });
    }
  });
});

router.get('/delete/:complaint_id', function(request, response){
  var complaint_id = request.params.complaint_id;
  var sapid = request.session.sapid;

  if (!sapid) {
    response.status(401).json({ message: 'Not authenticated' });
    return;
  }

  var query = 'DELETE FROM complaint WHERE complaint_id = $1';

  database.query(query, [complaint_id], function(error){
    if (error)
    {
      response.status(500).json({ message: 'Error deleting complaint.' });
    }
    else
    {
      const query1 = 'INSERT INTO history (complaint_id, sapid, type) VALUES ($1, $2, $3)';
      database.query(query1, [complaint_id, sapid, 'Deleted'], function (historyError) {
        if (historyError) {
          console.error(historyError);
          response.status(500).json({ message: 'Error logging history.' });
        } else {
          response.json({ message: 'Complaint deleted successfully.' });
        }
      });
    }
  });
});

module.exports = router;
