#include 'C:/Users/14044/Desktop/Coding/etsy-automation/json2.js'

// Load and parse transactions data
var transactionFile = File('C:/Users/14044/Desktop/Coding/etsy-automation/transactions.json');
var printFolder = new Folder('M:/Cobble Hill Miniatures/wallpaper-to-print');

if (!transactionFile.exists) {
  alert('File not found: ' + transactionFile.fsName);
  throw new Error('Missing transactions.json');
}

transactionFile.open('r');
var transactionData = transactionFile.read();
transactionFile.close();
transactionData = JSON.parse(transactionData);

// Organize data
var matte = [];
var peelAndStick = [];

for (var i = 0; i < transactionData.length; i++) {
  var t = transactionData[i];
  if (t['Date Shipped']) continue;

  var material = t['Variations'];
  var entry = {
    sku: t['SKU'],
    quantity: t['Quantity']
  };

  if (material === 'Material:Peel &amp; Stick') {
    peelAndStick.push(entry);
  } else {
    matte.push(entry);
  }
}

// Helper function to open and resize for printing
function openAndResizePrintFile(filePath) {
  var doc = app.open(filePath);

  // Step 1: Set resolution to 300 PPI without changing pixel size
doc.resizeImage(UnitValue(5100, "px"), UnitValue(3300, "px"), 300, ResampleMethod.BICUBIC);

  return doc;
}


// === PRINT MATTE FILES ===
for (var i = 0; i < matte.length; i++) {  // Only printing 1 for now
  var transaction = matte[i];
  var printFile = new File(printFolder.fsName + '/' + transaction.sku + '.tif');

  if (!printFile.exists) {
    alert('File not found: ' + printFile.fsName);
    continue;
  }

  var doc = openAndResizePrintFile(printFile);

  for (var j = 0; j < transaction.quantity; j++) {
    app.doAction('printFixed', 'Default Actions');
  }

  // doc.close(SaveOptions.DONOTSAVECHANGES);
}

alert('Matte files printed. Please load peel & stick paper and click okay.');

// === PRINT PEEL & STICK FILES ===
for (var i = 0; i < peelAndStick.length; i++) {  // Currently disabled
  var transaction = peelAndStick[i];
  var printFile = new File(printFolder.fsName + '/' + transaction.sku + '.tif');

  if (!printFile.exists) {
    alert('File not found: ' + printFile.fsName);
    continue;
  }

  var doc = openAndResizePrintFile(printFile);

  for (var j = 0; j < transaction.quantity; j++) {
    app.doAction('printFixed', 'Default Actions');
  }

  // doc.close(SaveOptions.DONOTSAVECHANGES);
}

alert('All done!');
