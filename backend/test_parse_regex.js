const rawResponse1 = `{
  "ot":"{"title":"Restoration and Repair Works of Roads and Structures in Shimla Rural Division","organization":"Himachal Pradesh Public Works Department","sector":"Road Construction","city":"Shimla","state":"Himachal Pradesh","country":"India","estimated_value":479996,"estimated_value_display":"₹4,79,996","deadline":"2026-03-19","description":"Tender invited for restoration and repair works including protection and retaining walls, stone soling, and maintenance tasks under Shimla Rural Division, Himachal Pradesh. Multiple works to be completed within one month each.","eligibility":["Contractor must be enlisted in H.P.PWD B&R","Registration renewed as per revised rules","Registered under Central GST Act 2017","Earnest money in NSCs/FDR required","Conditional tenders not accepted","Tender open for 75 days","Contractor must produce PAN, GST, EPF certificates","All materials to be procured by contractor"],"eligibility_text":"Eligible contractors must be enlisted in H.P.PWD B&R with registration renewed, and registered under CGST Act 2017. Earnest money in the form of NSCs/FDR duly pledged is mandatory. Tender validity is 75 days. Contractors must submit PAN, GST, and EPF certificates. All materials will be procured by the contractor. Conditional tenders are rejected.","certifications_required":["PAN","GST Registration","EPF Certificate"],"mandatory_conditions":["Earnest money in NSCs/FDR is compulsory","Submission on PWD Form 6 & 7/8","Registration with H.P.PWD. B&R","Materials to be procured by contractor","Conditional tenders rejected","Validity of offer 75 days","Compliance with technical specifications","Tender submission by deadline"],"ai_summary_html":"<div> <b>Organization:</b> Himachal Pradesh Public Works Department<br> <b>Project:</b> Restoration and repair works of roads and structures in Shimla Rural Division<br> <b>Estimated Value:</b> ₹4,79,996<br> <b>Deadline:</b> 2026-03-19<br> <b>Key Requirements:</b> <ul> <li>Contractors must be registered with H.P.PWD. B&R</li> <li>Earnest money mandatory in NSCs/FDR</li> <li>Registration renewed and GST registered</li> <li>Conditional tenders rejected</li> <li>Tender validity 75 days</li> <li>Materials to be procured by contractor</li> <li>Documents required: PAN, GST, EPF certificates</li> <li>Tender submitted by 19 March 2026</li> </ul> </div>","tags":["road","construction","government","HPPWD","maintenance","Shimla"]}"
}`;

function robustExtract(input) {
  if (typeof input !== 'string') return input;

  let str = input.trim();
  let parsed = {};

  try { parsed = JSON.parse(str); } catch (e) {}
  if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) return parsed;

  console.log("Standard JSON failed. Trying recovery...");
  
  // Find substring from first { to last }
  const match = str.match(/\{[\s\S]*\}/);
  if (!match) return {};
  
  let clean = match[0];
  
  // n8n often wraps objects in unescaped strings like: "ot":"{...}"
  // This replaces "ot":"{" with "ot": {
  clean = clean.replace(/"(ot|output|data)"\s*:\s*"{/g, '"$1": {');
  
  // And fix the closing }"}
  clean = clean.replace(/\}"\s*\}/g, '} }');
  clean = clean.replace(/\}"\s*\]/g, '} ]');

  try { parsed = JSON.parse(clean); } catch (e) {
    console.log("Regex clean JSON failed. Error:", e.message);
  }
  if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) return parsed;

  console.log("Trying JS Eval...");
  try {
     parsed = (new Function('return ' + clean))();
  } catch(e) {
     console.log("Eval failed:", e.message);
  }
  
  return parsed || {};
}

const res = robustExtract(rawResponse1);
console.log("Extracted Title:", res.ot ? res.ot.title : res.title);
