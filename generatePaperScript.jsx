// Cobble Hill Miniatures Automation Script (Fully Scripted Tiling)

// === CONFIGURATION === //
// For paperTemplate.psd
var templateGuideLeft = 150;
var templateGuideRight = 4950;
var templateGuideTop = 150;
var templateGuideBottom = 3150;

// For zoomMock.psd
var mockGuideLeft = 2500;
var mockGuideRight = 4550;

var zoomScale = 400; // percent increase in zoom view

// === DIRECTORIES === //
var baseFolder = Folder('M:/Cobble Hill Miniatures');
var blocksFolder = new Folder(baseFolder + '/pattern blocks');
var templateFile = new File(baseFolder + '/create_pattern/paperTemplate.psd');
var mockFile = new File(baseFolder + '/create_pattern/zoomMock.psd');
var exportFolder = new Folder('M:/Cobble Hill Miniatures/wallpaper-to-print');
var createPatternFolder = new Folder(baseFolder + '/create_pattern');

// === FUNCTIONS === //

function placeEmbedded(fileObj) {
  var desc = new ActionDescriptor();
  desc.putPath(charIDToTypeID('null'), fileObj);
  executeAction(stringIDToTypeID('placeEvent'), desc, DialogModes.NO);
}

function getNextFileNumber(folder, ext) {
  var files = folder.getFiles('*.' + ext);
  var nums = [];
  for (var i = 0; i < files.length; i++) {
    var name = files[i].name.replace(/\.[^\.]+$/, '');
    var n = parseInt(name);
    if (!isNaN(n)) nums.push(n);
  }
  return Math.max.apply(null, nums) + 1;
}

// === STEP 1: SAVE TILE === //
blocksFolder.create();
var doc = app.activeDocument;
var nextNum = getNextFileNumber(blocksFolder, 'png');
var tileName = nextNum + '.png';
var tilePath = blocksFolder + '/' + tileName;
var pngOptions = new PNGSaveOptions();
doc.saveAs(new File(tilePath), pngOptions, true, Extension.LOWERCASE);

// === STEP 2: OPEN TEMPLATE & TILE === //
app.open(templateFile);
var templateDoc = app.activeDocument;
var tileFile = new File(tilePath);
placeEmbedded(tileFile);
var tilePlaced = templateDoc.activeLayer;

var tileWidth = tilePlaced.bounds[2] - tilePlaced.bounds[0];
var tileHeight = tilePlaced.bounds[3] - tilePlaced.bounds[1];

var cols = Math.floor((templateGuideRight - templateGuideLeft) / tileWidth);
var rows = Math.ceil((templateGuideBottom - templateGuideTop) / tileHeight);

var tileGroup = templateDoc.layerSets.add();
tileGroup.name = 'Pattern Tile Group';
var bgLayer = templateDoc.artLayers.getByName('Background');
tileGroup.move(bgLayer, ElementPlacement.PLACEBEFORE);

var xOffset = templateGuideLeft - parseFloat(tilePlaced.bounds[0]);
var yOffset = templateGuideBottom - parseFloat(tilePlaced.bounds[3]);
tilePlaced.translate(xOffset, yOffset);

for (var y = 0; y < rows; y++) {
  for (var x = 0; x < cols; x++) {
    var dup = tilePlaced.duplicate();
    dup.translate(x * tileWidth, -y * tileHeight);
    dup.move(tileGroup, ElementPlacement.PLACEATEND);
  }
}
tilePlaced.remove();

// === STEP 3: EXPORT TIF === //
tileGroup.merge();
app.purge(PurgeTarget.HISTORYCACHES);
exportFolder.create();
var tifName = nextNum + '.tif';
var tifPath = exportFolder + '/' + tifName;
var tifFile = new File(tifPath);
var tifOptions = new TiffSaveOptions();
tifOptions.layers = false;
templateDoc.saveAs(tifFile, tifOptions, true, Extension.LOWERCASE);

// === STEP 4: UPDATE ZOOM MOCK === //
app.open(mockFile);
var mockDoc = app.activeDocument;
var wallLayer = mockDoc.artLayers.getByName('Design: wall');
app.activeDocument.activeLayer = wallLayer;
app.runMenuItem(stringIDToTypeID('placedLayerEditContents'));

var smartDoc = app.activeDocument;
placeEmbedded(new File(tifPath));
var placed = smartDoc.activeLayer;

placed.resize(180, 180);

// Remove all other layers except the new tile and 'sample design'
for (var i = smartDoc.artLayers.length - 1; i >= 0; i--) {
  var lyr = smartDoc.artLayers[i];
  if (lyr.name !== 'sample design' && lyr !== placed) lyr.remove();
}

smartDoc.save();

// === STEP 5: SAVE MOCKUP PNG === //
app.open(mockFile);

mockDoc = app.activeDocument;
mockDoc.saveAs(
  new File(createPatternFolder + '/mockup.png'),
  pngOptions,
  true,
  Extension.LOWERCASE
);

// === STEP 6: CLIP ZOOM CIRCLE === //
mockDoc = app.activeDocument;
placeEmbedded(new File(tilePath));
var zoomTile = mockDoc.activeLayer;
zoomTile.resize(zoomScale, zoomScale);
// zoomTile.move(
//   mockDoc.artLayers.getByName('Shape 1'),
//   ElementPlacement.PLACEBEFORE
// );

// // Create clipping mask with Shape 1
// app.activeDocument.activeLayer = zoomTile;
// executeAction(
//   stringIDToTypeID('createClippingMask'),
//   undefined,
//   DialogModes.NO
// );

// Ensure zoomTile is right above Shape 1
var shapeLayer = mockDoc.artLayers.getByName('Shape 1');
zoomTile.move(shapeLayer, ElementPlacement.PLACEBEFORE);

// Set zoomTile as the active layer
mockDoc.activeLayer = zoomTile;

// Select the previous layer (Shape 1) as base
mockDoc.activeLayer = shapeLayer;
mockDoc.selection.selectAll(); // Trick to force focus shift

// Re-select zoomTile again to ensure correct layering
mockDoc.activeLayer = zoomTile;

// Use shortcut action to make clipping mask
var idGrp = stringIDToTypeID('groupEvent');
executeAction(idGrp, undefined, DialogModes.NO);

mockDoc.artLayers.getByName('Shape 1').visible = true;

// Set zoomTile as the active layer
mockDoc.activeLayer = zoomTile;

// Get Shape 1 center
var shapeLayer = mockDoc.artLayers.getByName('Shape 1');
var shapeBounds = shapeLayer.bounds;
var shapeCenterX = (shapeBounds[0].as('px') + shapeBounds[2].as('px')) / 2;
var shapeCenterY = (shapeBounds[1].as('px') + shapeBounds[3].as('px')) / 2;

// Get zoomTile center
var tileBounds = zoomTile.bounds;
var tileCenterX = (tileBounds[0].as('px') + tileBounds[2].as('px')) / 2;
var tileCenterY = (tileBounds[1].as('px') + tileBounds[3].as('px')) / 2;

zoomTile.translate(shapeCenterX - tileCenterX, shapeCenterY - tileCenterY);

mockDoc.saveAs(
  new File(createPatternFolder + '/mockupZoom.png'),
  pngOptions,
  true,
  Extension.LOWERCASE
);

alert('✨ All done! Your tile, template, and mockups are ready.');
