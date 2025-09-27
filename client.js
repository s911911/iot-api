let request = require('request');

let url = `http://localhost:3000`;

//first create request new sensor reading with POST.
request.post(url, async function (err, response, body) {
    if(err){
  console.log('error:', err);
    } else {
  console.log("New sensor data requested");
    }
});

//first read the data using GET.
request(url, async function (err, response, body) {
    if(err){
        console.log('error:', err);
    } else {
  let sensorDocuments = JSON.parse(body);
        console.log(sensorDocuments);
    }
});

//first read the data using GET.
let url2 = `http://localhost:3000/669cc1a2dbeef670a5c6ccc3`;
request(url2, async function (err, response, body) {
    if(err){
        console.log('error:', err);
    } else {
  let sensorDocuments = JSON.parse(body);
        console.log(sensorDocuments);
    }
});

async function createReading() {
  const body = { id: 2, name: 'Lab B', address: 'B-203', temperature: 23.1 };
  const res = await fetch('http://localhost:5000/api/readings', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  console.log(await res.json());
}

async function loadLatest() {
  const res = await fetch('http://localhost:5000/api/readings/latest');
  console.log(await res.json());
}

async function weatherLookup(q='Melbourne, AU') {
  const res = await fetch('http://localhost:5000/api/weather?location=' + encodeURIComponent(q));
  console.log(await res.json());
}
