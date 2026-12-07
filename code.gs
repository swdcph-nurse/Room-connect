const APP_VERSION = '2026-05-12';
const CACHE_TTL_SECONDS = 300;
const LOCK_WAIT_MS = 10000;
const DATE_FORMAT = 'yyyy-MM-dd';
const DATETIME_FORMAT = 'yyyy-MM-dd HH:mm:ss';
const ROOM_CONFIG_CACHE_KEY = 'ROOM_CONFIG_DATA_V1';
const DEFAULT_BOOKING_START_ROW = 2;
const BOOKING_START_COLUMN = 3; // Column C
const BOOKING_COLUMN_COUNT = 15; // C:Q

const DEFAULT_OPTIONS = {
  patientTypes: ['ผู้ป่วยที่กำลังรักษาอยู่', 'ผู้ป่วยจองล่วงหน้า'],
  rights: [
    'บัตรทอง',
    'ประกันสังคม',
    'ประกันสังคมคลอดบุตร',
    'สิทธิ์สวัสดิการข้าราชการ และรัฐวิสาหกิจ/อปท. (เบิกได้-จ่ายตรง)',
    'อสม.',
    'บุคคลในครอบครัวอสม.',
    'อื่นๆ'
  ],
  departments: [
    'กุมารเวชกรรม',
    'อายุรกรรมหญิง',
    'อายุรกรรมชาย',
    'ศัลยกรรมกระดูก',
    'ศัลยกรรมทั่วไป',
    'จักษุ (ตา)',
    'โสต ศอ นาสิก (หูคอจมูก)',
    'สูติ-นรีเวช',
    'อื่นๆ'
  ],
  roomPrices: ['1000', '1200', '1400', '1500']
};

const DEFAULT_ROOM_CONFIGS = [
  { department: 'ศัลยกรรมทั่วไป', price: '1200', roomName: 'ศัลยกรรมทั่วไป - ห้องพิเศษสามัญ (ราคา 1,200)', capacity: '1 เตียง', note: '' },
  { department: 'ศัลยกรรมกระดูก', price: '1200', roomName: 'ศัลยกรรมกระดูก - ห้องพิเศษสามัญ (ราคา 1,200)', capacity: '1 เตียง', note: '' },
  { department: 'สูติ-นรีเวช', price: '1200', roomName: 'สูติ-นรีเวช - ห้องพิเศษสามัญ (ราคา 1,200)', capacity: '1 เตียง', note: '' },
  { department: 'สูติ-นรีเวช', price: '1500', roomName: 'สูติ-นรีเวช - ห้องพิเศษ VVIP (ราคา 1,500)', capacity: '1 เตียง', note: '' },
  { department: 'อื่นๆ', price: '1400', roomName: 'พวงชมพู - หอผู้ป่วยพิเศษ (ราคา 1,400)', capacity: '1 เตียง', note: '' },
  { department: 'กุมารเวชกรรม', price: '1200', roomName: 'กุมารเวชกรรม - ห้องพิเศษสามัญ (ราคา 1,200)', capacity: '1 เตียง', note: '' },
  { department: 'อายุรกรรมชาย', price: '1200', roomName: 'อายุรกรรมชาย - ห้องพิเศษสามัญ (ราคา 1,200)', capacity: '1 เตียง', note: '' },
  { department: 'อายุรกรรมหญิง', price: '1200', roomName: 'อายุรกรรมหญิง - ห้องพิเศษสามัญ (ราคา 1,200)', capacity: '1 เตียง', note: '' },
  { department: 'อื่นๆ', price: '1400', roomName: 'ปาริฉัตร - หอผู้ป่วยพิเศษ (ราคา 1,400)', capacity: '1 เตียง', note: '' },
  { department: 'อื่นๆ', price: '1000', roomName: 'เคมีบำบัด - ห้องพิเศษสามัญ (ราคา 1,000)', capacity: '1 เตียง', note: '' }
];

const DEFAULT_CONFIG = {
  spreadsheetId: '1P5bFZMpQ1Ws_-Vu1JnyyF-Obh4qYoHnHLqRrGH72WCM',
  sheetName: 'จองห้องพิเศษ',
  roomConfigRangeName: 'ROOM_CONFIG',
  roomConfigSheetName: 'RoomConfig',
  templateDocId: '10q6jn5w463c6yDp6rksxwkavT9pfhR67ZEzpGBSpDKs',
  outputFolderId: '1nG2m1XrXDvd_dd0OFH_6sfZu3uDLTHqB',
  lineId: 'parichat4.vip',
  
  // 1. เพิ่ม '2010383828' เข้าไปใน Array ของ lineChannelIds
  lineChannelIds: ['2010054954', '2010054955', '2010054956', '2010383632', '2010383828'], 
  
  frontendOrigin: '',
  bookingStartRow: DEFAULT_BOOKING_START_ROW,
  
  // 2. ตรวจสอบให้แน่ใจว่าใส่ Access Token ตรงนี้แล้ว (หากมีอยู่แล้วก็ไม่ต้องเปลี่ยน)
  lineChannelAccessToken: 'ug+pjikCCxziYAHf6KZcvIEx3CV/UEc6dU2sAOHrsTUZ8EtGwlgyny372oTkptyFCAIOHpTnZCJJ8TKVTdarUEfs31YKcMDcUiLfjdU3K6+RKXrIPOHBwJzB5VXlcpGFYs8QWS9m9TbSV8njlAxsEwdB04t89/1O/w1cDnyilFU='
};

function doGet(e) {
  warmCache();

  const params = (e && e.parameter) || {};
  const action = sanitizeText_(params.action || 'info');

  if (action === 'bootstrap') {
    return createJsonResponse_(getBootstrapData(), params.prefix);
  }

  if (action === 'submitBooking') {
    let requestId = '';
    try {
      const payload = parseBookingPayload_(e);
      requestId = sanitizeText_(payload.requestId || params.requestId || '');
      const result = submitBooking(payload);

      return createJsonResponse_({
        type: 'booking-submit-result',
        ok: true,
        requestId: requestId,
        data: result
      }, params.prefix);
    } catch (error) {
      return createJsonResponse_({
        type: 'booking-submit-result',
        ok: false,
        requestId: requestId,
        error: {
          message: buildErrorMessage_(error)
        }
      }, params.prefix);
    }
  }

  if (action === 'health') {
    return createJsonResponse_({
      ok: true,
      service: 'special-room-booking-api',
      version: APP_VERSION,
      generatedAt: formatDateTime_(new Date())
    }, params.prefix);
  }

  return createJsonResponse_({
    ok: true,
    service: 'special-room-booking-api',
    version: APP_VERSION,
    availableActions: ['bootstrap', 'health', 'submitBooking'],
    usage: {
      get: '?action=bootstrap&prefix=callbackName',
      post: 'action=submitBooking'
    }
  }, params.prefix);
}

function doPost(e) {
  const params = (e && e.parameter) || {};
  const responseMode = sanitizeText_(params.responseMode || 'iframe');
  const origin = sanitizeOrigin_(params.origin || getAppConfig_().frontendOrigin || '');
  let requestId = '';

  try {
    const payload = parseBookingPayload_(e);
    requestId = sanitizeText_(payload.requestId || '');
    const result = submitBooking(payload);

    return createSubmissionResponse_({
      type: 'booking-submit-result',
      ok: true,
      requestId: requestId,
      data: result
    }, responseMode, origin);
  } catch (error) {
    return createSubmissionResponse_({
      type: 'booking-submit-result',
      ok: false,
      requestId: requestId,
      error: {
        message: buildErrorMessage_(error)
      }
    }, responseMode, origin);
  }
}

function warmCache() {
  getRoomConfigurations();
}

function clearRoomConfigCache() {
  CacheService.getScriptCache().remove(ROOM_CONFIG_CACHE_KEY);
}

function seedDefaultProperties() {
  const properties = PropertiesService.getScriptProperties();
  properties.setProperties({
    SPREADSHEET_ID: DEFAULT_CONFIG.spreadsheetId,
    SHEET_NAME: DEFAULT_CONFIG.sheetName,
    ROOM_CONFIG_RANGE_NAME: DEFAULT_CONFIG.roomConfigRangeName,
    ROOM_CONFIG_SHEET_NAME: DEFAULT_CONFIG.roomConfigSheetName,
    TEMPLATE_DOC_ID: DEFAULT_CONFIG.templateDocId,
    OUTPUT_FOLDER_ID: DEFAULT_CONFIG.outputFolderId,
    LINE_ID: DEFAULT_CONFIG.lineId,
    LINE_CHANNEL_IDS: DEFAULT_CONFIG.lineChannelIds.join(','),
    FRONTEND_ORIGIN: DEFAULT_CONFIG.frontendOrigin,
    BOOKING_START_ROW: String(DEFAULT_CONFIG.bookingStartRow),
    LINE_CHANNEL_ACCESS_TOKEN: DEFAULT_CONFIG.lineChannelAccessToken || ''
  }, false);
}

function getBootstrapData() {
  const config = getAppConfig_();
  return {
    ok: true,
    version: APP_VERSION,
    generatedAt: formatDateTime_(new Date()),
    today: formatDate_(new Date()),
    options: DEFAULT_OPTIONS,
    roomConfigurations: getRoomConfigurations(),
    lineId: config.lineId,
    lineContactUrl: buildLineContactUrl_(config.lineId),
    submitMode: 'jsonp'
  };
}

function getRoomConfigurations() {
  const cache = CacheService.getScriptCache();
  const cachedValue = cache.get(ROOM_CONFIG_CACHE_KEY);
  if (cachedValue) {
    return JSON.parse(cachedValue);
  }

  const roomConfigurations = loadRoomConfigurations_();
  SpreadsheetApp.flush();
  cache.put(ROOM_CONFIG_CACHE_KEY, JSON.stringify(roomConfigurations), CACHE_TTL_SECONDS);
  return roomConfigurations;
}

function submitBooking(formData) {
  const normalized = normalizeBookingPayload_(formData);
  validateBookingPayload_(normalized);
  normalized.line = verifyLineIdentity_(normalized.line);

  const bookingReference = buildBookingReference_();
  const savedAt = writeBookingToSheet_(normalized, bookingReference);

  let pdfResult = {
    enabled: false,
    url: '',
    fileName: '',
    error: ''
  };

  try {
    pdfResult = generateBookingConfirmationPdf_(normalized, bookingReference, savedAt);
    if (pdfResult && pdfResult.url) {
      writePdfMappingToSheet_(bookingReference, pdfResult.url, normalized.patientName, savedAt);
    }
  } catch (error) {
    pdfResult = {
      enabled: true,
      url: '',
      fileName: '',
      error: buildErrorMessage_(error)
    };
  }

  if (normalized.line && normalized.line.userId) {
    sendLineFlexMessageBackend_(normalized, bookingReference, savedAt, pdfResult.url);
  }

  return {
    success: true,
    bookingReference: bookingReference,
    savedAt: formatDateTime_(savedAt),
    pdf: pdfResult,
    line: {
      verified: normalized.line.verified,
      displayName: normalized.line.displayName,
      userId: normalized.line.userId,
      environment: normalized.line.environment
    },
    lineContactUrl: buildLineContactUrl_(getAppConfig_().lineId)
  };
}

function writeBookingToSheet_(booking, bookingReference) {
  const lock = LockService.getScriptLock();
  const config = getAppConfig_();
  const savedAt = new Date();
  let hasLock = false;

  try {
    lock.waitLock(LOCK_WAIT_MS);
    hasLock = true;

    const ss = SpreadsheetApp.openById(config.spreadsheetId);
    const sheet = ss.getSheetByName(config.sheetName);
    if (!sheet) {
      throw new Error('ไม่พบชีตสำหรับบันทึกข้อมูลการจอง');
    }

    const nextRow = Math.max(sheet.getLastRow() + 1, config.bookingStartRow);
    const rowValues = buildBookingRow_(booking, bookingReference, savedAt);

    sheet.getRange(nextRow, 5, 1, 1).setNumberFormat('@');
    sheet.getRange(nextRow, BOOKING_START_COLUMN, 1, BOOKING_COLUMN_COUNT).setValues([rowValues]);

    SpreadsheetApp.flush();
    return savedAt;
  } catch (error) {
    if (!hasLock) {
      throw new Error('ระบบไม่ว่างชั่วคราว กรุณาลองใหม่อีกครั้ง');
    }
    throw error;
  } finally {
    SpreadsheetApp.flush();
    if (hasLock) {
      lock.releaseLock();
    }
  }
}

function createDefaultTemplateDoc_(outputFolderId) {
  const folder = DriveApp.getFolderById(outputFolderId);
  const doc = DocumentApp.create('Template_ใบจองห้องพิเศษ_ระบบ');
  
  const file = DriveApp.getFileById(doc.getId());
  folder.addFile(file);
  DriveApp.getRootFolder().removeFile(file);
  
  const body = doc.getBody();
  
  body.setMarginTop(36);
  body.setMarginBottom(36);
  body.setMarginLeft(36);
  body.setMarginRight(36);
  
  const title = body.appendParagraph('ใบยืนยันการจองห้องพิเศษ');
  title.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  title.setFontSize(20);
  title.setBold(true);
  title.setFontFamily('Prompt');
  title.setSpacingAfter(6);
  
  const subtitle = body.appendParagraph('โรงพยาบาลสมเด็จพระยุพราชสว่างแดนดิน');
  subtitle.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  subtitle.setFontSize(13);
  subtitle.setFontFamily('Prompt');
  subtitle.setSpacingAfter(24);
  
  const cells = [
    ['เลขอ้างอิงการจอง', '{{booking_reference}}'],
    ['วันที่บันทึกรายการ', '{{generated_at}}'],
    ['ชื่อ-สกุลผู้ป่วย', '{{patient_name}} ({{patient_type}})'],
    ['เบอร์โทรศัพท์', '{{phone}}'],
    ['วันที่จองห้อง', '{{booking_date}}'],
    ['วันที่ต้องการเข้าพัก', '{{checkin_date}}'],
    ['สิทธิ์การรักษา', '{{rights}}'],
    ['หอผู้ป่วย/แผนก', '{{department}}'],
    ['รายละเอียดการนัดหมาย', '{{appointment_details}}'],
    ['แพทย์ผู้ดูแล', '{{doctor_name}}'],
    ['ห้องพิเศษที่เลือก', '{{room_booked}}'],
    ['ราคาค่าห้อง', '{{room_price}} บาท/คืน'],
    ['เป็นเจ้าหน้าที่/ญาติสายตรง', '{{staff_or_relative}}'],
    ['ข้อมูลเจ้าหน้าที่', '{{staff_name}}'],
    ['หมายเหตุการจอง', '{{notes}}'],
    ['ช่องทางการติดต่อ LINE', 'LINE ID: {{line_id}}']
  ];
  
  const table = body.appendTable(cells);
  table.setBorderColor('#e0e0e0');
  table.setBorderWidth(1);
  
  for (let i = 0; i < cells.length; i++) {
    const row = table.getRow(i);
    const cell0 = row.getCell(0);
    cell0.setBackgroundColor('#f5f7f8');
    cell0.setPaddingLeft(10);
    cell0.setPaddingRight(10);
    cell0.setPaddingTop(8);
    cell0.setPaddingBottom(8);
    
    const p0 = cell0.getChild(0).asParagraph();
    p0.setFontFamily('Prompt');
    p0.setFontSize(10);
    p0.setBold(true);
    p0.editAsText().setForegroundColor('#0e3a46');
    
    const cell1 = row.getCell(1);
    cell1.setPaddingLeft(10);
    cell1.setPaddingRight(10);
    cell1.setPaddingTop(8);
    cell1.setPaddingBottom(8);
    
    const p1 = cell1.getChild(0).asParagraph();
    p1.setFontFamily('Prompt');
    p1.setFontSize(10);
    p1.editAsText().setForegroundColor('#333333');
  }
  
  doc.saveAndClose();
  
  PropertiesService.getScriptProperties().setProperty('TEMPLATE_DOC_ID', doc.getId());
  
  return doc.getId();
}

function writePdfMappingToSheet_(bookingReference, pdfUrl, patientName, savedAt) {
  const lock = LockService.getScriptLock();
  const config = getAppConfig_();
  let hasLock = false;

  try {
    lock.waitLock(LOCK_WAIT_MS);
    hasLock = true;

    const ss = SpreadsheetApp.openById(config.spreadsheetId);
    let sheet = ss.getSheetByName('ลิงก์ใบจอง PDF');
    if (!sheet) {
      sheet = ss.insertSheet('ลิงก์ใบจอง PDF');
      sheet.appendRow(['เลขอ้างอิง (Booking Reference)', 'ลิงก์ไฟล์ PDF (PDF URL)', 'ชื่อผู้ป่วย (Patient Name)', 'เวลาที่บันทึก (Saved At)']);
      sheet.getRange(1, 1, 1, 4).setFontWeight('bold').setBackgroundColor('#f5f7f8');
    }

    sheet.appendRow([
      bookingReference,
      pdfUrl,
      patientName,
      formatDateTime_(savedAt)
    ]);

    SpreadsheetApp.flush();
  } catch (error) {
    console.error('Failed to write PDF mapping to sheet:', error);
  } finally {
    if (hasLock) {
      lock.releaseLock();
    }
  }
}

function generateBookingConfirmationPdf_(booking, bookingReference, savedAt) {
  const config = getAppConfig_();
  if (!config.outputFolderId) {
    return {
      enabled: false,
      url: '',
      fileName: '',
      error: 'ไม่ได้ระบุโฟลเดอร์สำหรับบันทึกไฟล์ PDF'
    };
  }

  const templateDocId = '10q6jn5w463c6yDp6rksxwkavT9pfhR67ZEzpGBSpDKs';

  const timeStamp = Utilities.formatDate(savedAt, getAppTimeZone_(), 'yyyyMMdd_HHmmss');
  const baseName = 'ใบจองห้องพิเศษ_' + booking.patientName + '_' + timeStamp;
  const outputFolder = DriveApp.getFolderById(config.outputFolderId);
  const templateFile = DriveApp.getFileById(templateDocId);
  const workingDocFile = templateFile.makeCopy(baseName, outputFolder);
  const document = DocumentApp.openById(workingDocFile.getId());
  const body = document.getBody();

  const replacements = {
    patient_name: booking.patientName,
    fullname: booking.patientName,
    patient_type: booking.patientType,
    phone: booking.phone,
    booking_date: formatDate_(booking.bookingDate),
    checkin_date: booking.checkinDate ? formatDate_(booking.checkinDate) : '-',
    rights: booking.rights,
    department: booking.department,
    appointment_details: booking.appointmentDetails || '-',
    doctor_name: booking.doctorName || '-',
    room_price: booking.roomPrices.join(', '),
    room_booked: booking.roomBooked.join(', '),
    staff_or_relative: booking.isStaffOrRelative ? 'ใช่' : 'ไม่ใช่',
    notes: booking.notes || '-',
    staff_name: booking.staffName || '-',
    booking_reference: bookingReference,
    booking_id: bookingReference,
    generated_at: formatDateTime_(savedAt),
    line_id: config.lineId || '-'
  };

  Object.keys(replacements).forEach(function(key) {
    replacePlaceholder_(body, key, replacements[key]);
  });

  document.saveAndClose();

  const pdfBlob = workingDocFile.getAs(MimeType.PDF).setName(baseName + '.pdf');
  const pdfFile = outputFolder.createFile(pdfBlob);
  workingDocFile.setTrashed(true);

  try {
    pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (sharingError) {
    console.error('Failed to set PDF sharing permissions:', sharingError);
  }

  return {
    enabled: true,
    url: pdfFile.getUrl(),
    fileName: pdfFile.getName(),
    error: ''
  };
}

function loadRoomConfigurations_() {
  const config = getAppConfig_();
  const ss = SpreadsheetApp.openById(config.spreadsheetId);
  let rows = [];

  const namedRange = ss.getRangeByName(config.roomConfigRangeName);
  if (namedRange) {
    rows = namedRange.getDisplayValues();
  } else {
    const sheet = ss.getSheetByName(config.roomConfigSheetName);
    if (sheet) {
      rows = sheet.getDataRange().getDisplayValues();
    }
  }

  if (!rows || rows.length === 0) {
    return DEFAULT_ROOM_CONFIGS.slice();
  }

  return normalizeRoomConfigRows_(rows);
}

function normalizeRoomConfigRows_(rows) {
  const headerMap = buildHeaderMap_(rows[0]);
  const hasHeader = Object.keys(headerMap).length > 0;
  const dataRows = hasHeader ? rows.slice(1) : rows;

  const roomConfigurations = dataRows.map(function(row, index) {
    const department = sanitizeText_(readRoomConfigCell_(row, headerMap, hasHeader ? 'department' : 0));
    const price = sanitizeText_(readRoomConfigCell_(row, headerMap, hasHeader ? 'price' : 1));
    const roomName = sanitizeText_(readRoomConfigCell_(row, headerMap, hasHeader ? 'roomName' : 2));
    const capacity = sanitizeText_(readRoomConfigCell_(row, headerMap, hasHeader ? 'capacity' : 3));
    const note = sanitizeText_(readRoomConfigCell_(row, headerMap, hasHeader ? 'note' : 4));
    const activeValue = sanitizeText_(readRoomConfigCell_(row, headerMap, hasHeader ? 'active' : 5));

    return {
      id: buildRoomKey_(department, price, roomName, index),
      department: department,
      price: price,
      roomName: roomName,
      capacity: capacity || '1 เตียง',
      note: note,
      active: activeValue ? !/^(n|no|false|0|ปิดใช้งาน)$/i.test(activeValue) : true
    };
  }).filter(function(item) {
    return item.department && item.price && item.roomName && item.active;
  }).sort(function(left, right) {
    return [left.department, left.price, left.roomName].join('|')
      .localeCompare([right.department, right.price, right.roomName].join('|'));
  });

  return roomConfigurations.length ? roomConfigurations : DEFAULT_ROOM_CONFIGS.slice();
}

function buildHeaderMap_(headerRow) {
  if (!headerRow || !headerRow.length) {
    return {};
  }

  const aliases = {
    department: ['department', 'ward', 'หอผู้ป่วย', 'แผนก', 'หอผู้ป่วย/แผนก', 'departmentname'],
    price: ['price', 'ราคาห้อง', 'roomprice'],
    roomName: ['room', 'roomname', 'ห้อง', 'ห้องพิเศษ', 'ชื่อห้อง'],
    capacity: ['capacity', 'จำนวนเตียง', 'ความจุ'],
    note: ['note', 'หมายเหตุ', 'รายละเอียด'],
    active: ['active', 'enabled', 'status', 'สถานะ']
  };

  const normalizedHeaders = headerRow.map(function(cell) {
    return normalizeHeaderText_(cell);
  });

  const map = {};
  Object.keys(aliases).forEach(function(key) {
    const normalizedAliases = aliases[key].map(function(alias) {
      return normalizeHeaderText_(alias);
    });
    const headerIndex = normalizedHeaders.findIndex(function(headerName) {
      return normalizedAliases.indexOf(headerName) !== -1;
    });
    if (headerIndex !== -1) {
      map[key] = headerIndex;
    }
  });

  return map;
}

function readRoomConfigCell_(row, headerMap, keyOrIndex) {
  if (typeof keyOrIndex === 'number') {
    return row[keyOrIndex] || '';
  }
  const index = headerMap[keyOrIndex];
  return typeof index === 'number' ? row[index] || '' : '';
}

function normalizeBookingPayload_(formData) {
  const data = formData || {};
  const timeZone = getAppTimeZone_();
  const requestId = sanitizeText_(data.requestId || Utilities.getUuid());
  const roomPrices = parseStringArray_(data.roomPrices || data.roomPrice);
  const roomBooked = parseStringArray_(data.roomBooked);

  const bookingDate = parseFormDate_(data.bookingDate, timeZone, 'วันที่จองห้อง');
  const checkinDate = data.checkinDate
    ? parseFormDate_(data.checkinDate, timeZone, 'วันที่ต้องการเข้าพัก')
    : null;

  return {
    requestId: requestId,
    patientType: sanitizeText_(data.patientType),
    patientName: sanitizeText_(data.patientName),
    phone: sanitizePhone_(data.phone),
    bookingDate: bookingDate,
    checkinDate: checkinDate,
    rights: sanitizeText_(data.rights) === 'อื่นๆ'
      ? 'อื่นๆ (' + sanitizeText_(data.rightsOther).slice(0, 200) + ')'
      : sanitizeText_(data.rights),
    department: sanitizeText_(data.department),
    appointmentDetails: sanitizeMultilineText_(data.appointmentDetails),
    doctorName: sanitizeText_(data.doctorName),
    roomPrices: roomPrices,
    roomBooked: roomBooked,
    isStaffOrRelative: toBoolean_(data.isStaffOrRelative),
    notes: sanitizeMultilineText_(data.notes || data.relationDetails),
    staffName: sanitizeText_(data.staffName),
    line: normalizeLinePayload_(data.line)
  };
}

function validateBookingPayload_(booking) {
  if (!booking.patientType) {
    throw new Error('กรุณาเลือกประเภทผู้ป่วย');
  }
  if (!booking.patientName) {
    throw new Error('กรุณาระบุชื่อ-สกุลผู้เข้าพัก');
  }
  if (!booking.bookingDate) {
    throw new Error('กรุณาระบุวันที่จองห้อง');
  }
  if (booking.patientType === 'ผู้ป่วยจองล่วงหน้า' && !booking.checkinDate) {
    throw new Error('กรุณาระบุวันที่ต้องการเข้าพักสำหรับผู้ป่วยจองล่วงหน้า');
  }
  if (!booking.rights) {
    throw new Error('กรุณาเลือกสิทธิ์การรักษา');
  }
  if (booking.rights === 'อื่นๆ ()') {
    throw new Error('กรุณาระบุสิทธิ์การรักษาอื่นๆ');
  }
  if (!booking.department) {
    throw new Error('กรุณาเลือกหอผู้ป่วยหรือแผนก');
  }
  if (!booking.phone) {
    throw new Error('กรุณาระบุหมายเลขโทรศัพท์');
  }
  if (booking.roomPrices.length === 0) {
    throw new Error('กรุณาเลือกราคาห้องพิเศษอย่างน้อย 1 รายการ');
  }
  if (booking.roomBooked.length === 0) {
    throw new Error('กรุณาเลือกห้องพิเศษอย่างน้อย 1 ห้อง');
  }
  if (booking.isStaffOrRelative && !booking.notes) {
    throw new Error('กรุณาระบุรายละเอียดเจ้าหน้าที่หรือญาติสายตรง');
  }
  if (booking.checkinDate && booking.checkinDate.getTime() < booking.bookingDate.getTime()) {
    throw new Error('วันที่ต้องการเข้าพักต้องไม่ก่อนวันที่จองห้อง');
  }
  const availableRooms = getRoomConfigurations().map(function(room) {
    return room.roomName;
  });

  const invalidRooms = booking.roomBooked.filter(function(roomName) {
    return availableRooms.indexOf(roomName) === -1;
  });

  if (invalidRooms.length > 0) {
    throw new Error('มีห้องที่เลือกไม่ตรงกับที่มีในระบบ: ' + invalidRooms.join(', '));
  }
}

function buildBookingRow_(booking, bookingReference, savedAt) {
  return [
    booking.patientType,
    booking.patientName,
    booking.phone,
    formatDate_(booking.bookingDate),
    booking.checkinDate ? formatDate_(booking.checkinDate) : '',
    booking.rights,
    '',
    booking.department,
    booking.appointmentDetails,
    booking.doctorName,
    booking.roomPrices.join(', '),
    booking.roomBooked.join(', '),
    booking.isStaffOrRelative ? 'ใช่' : 'ไม่ใช่',
    mergeNotes_(booking, bookingReference, savedAt),
    booking.staffName
  ];
}

function mergeNotes_(booking, bookingReference, savedAt) {
  const noteParts = [];

  if (booking.notes) {
    noteParts.push(booking.notes);
  }
  if (booking.line && (booking.line.verified || booking.line.userId)) {
    noteParts.push('LINE: ' + (booking.line.displayName || '-'));
    noteParts.push('LINE User ID: ' + (booking.line.userId || '-'));
    noteParts.push('LINE Env: ' + (booking.line.environment || '-'));
    if (!booking.line.verified) {
      noteParts.push('(ไม่ได้ยืนยันด้วย ID Token)');
    }
  }
  noteParts.push('เลขอ้างอิง: ' + bookingReference);
  noteParts.push('เวลาบันทึก: ' + formatDateTime_(savedAt));

  return noteParts.join(' | ');
}

function parseBookingPayload_(e) {
  const params = (e && e.parameter) || {};
  if (params.payload) {
    return JSON.parse(params.payload);
  }

  if (e && e.postData && e.postData.contents) {
    const rawBody = String(e.postData.contents).trim();
    if (rawBody) {
      return JSON.parse(rawBody);
    }
  }

  return params;
}

function createJsonResponse_(payload, prefix) {
  const safePrefix = sanitizeJsonpCallback_(prefix);
  const jsonText = JSON.stringify(payload);

  if (safePrefix) {
    return ContentService.createTextOutput(safePrefix + '(' + jsonText + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService.createTextOutput(jsonText)
    .setMimeType(ContentService.MimeType.JSON);
}

function createSubmissionResponse_(payload, responseMode, origin) {
  if (responseMode === 'json') {
    return createJsonResponse_(payload);
  }

  const safePayload = JSON.stringify(payload)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e');
  const targetOrigin = origin || '*';
  const safeOrigin = JSON.stringify(targetOrigin);

  const html = [
    '<!doctype html>',
    '<html lang="th"><head><meta charset="utf-8"><title>submit-result</title></head><body>',
    '<script>',
    '(function(){',
    'var payload = ' + safePayload + ';',
    'var targetOrigin = ' + safeOrigin + ';',
    'if (window.parent && window.parent !== window) {',
    '  window.parent.postMessage(payload, targetOrigin || "*");',
    '}',
    'document.body.innerHTML = "<p>ส่งข้อมูลกลับเรียบร้อยแล้ว สามารถปิดหน้าต่างนี้ได้</p>";',
    '}());',
    '</script>',
    '</body></html>'
  ].join('');

  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getAppConfig_() {
  const properties = PropertiesService.getScriptProperties().getProperties();

  return {
    spreadsheetId: sanitizeText_(properties.SPREADSHEET_ID || DEFAULT_CONFIG.spreadsheetId),
    sheetName: sanitizeText_(properties.SHEET_NAME || DEFAULT_CONFIG.sheetName),
    roomConfigRangeName: sanitizeText_(properties.ROOM_CONFIG_RANGE_NAME || DEFAULT_CONFIG.roomConfigRangeName),
    roomConfigSheetName: sanitizeText_(properties.ROOM_CONFIG_SHEET_NAME || DEFAULT_CONFIG.roomConfigSheetName),
    templateDocId: sanitizeText_(properties.TEMPLATE_DOC_ID || DEFAULT_CONFIG.templateDocId),
    outputFolderId: sanitizeText_(properties.OUTPUT_FOLDER_ID || DEFAULT_CONFIG.outputFolderId),
    lineId: sanitizeText_(properties.LINE_ID || DEFAULT_CONFIG.lineId),
    lineChannelIds: parseStringArray_(properties.LINE_CHANNEL_IDS || DEFAULT_CONFIG.lineChannelIds.join(',')),
    frontendOrigin: sanitizeOrigin_(properties.FRONTEND_ORIGIN || DEFAULT_CONFIG.frontendOrigin),
    bookingStartRow: parsePositiveInteger_(properties.BOOKING_START_ROW, DEFAULT_CONFIG.bookingStartRow),
    lineChannelAccessToken: sanitizeText_(properties.LINE_CHANNEL_ACCESS_TOKEN || DEFAULT_CONFIG.lineChannelAccessToken)
  };
}

function normalizeLinePayload_(linePayload) {
  const payload = linePayload || {};
  return {
    environment: sanitizeText_(payload.environment),
    channelId: sanitizeText_(payload.channelId),
    liffId: sanitizeText_(payload.liffId),
    idToken: sanitizeText_(payload.idToken),
    displayName: sanitizeText_(payload.displayName),
    userId: sanitizeText_(payload.userId),
    pictureUrl: sanitizeText_(payload.pictureUrl),
    inClient: toBoolean_(payload.inClient),
    loggedIn: toBoolean_(payload.loggedIn),
    verified: false
  };
}

function verifyLineIdentity_(linePayload) {
  const line = normalizeLinePayload_(linePayload);
  if (!line.idToken) {
    return line;
  }

  const config = getAppConfig_();
  const channelIds = config.lineChannelIds && config.lineChannelIds.length
    ? config.lineChannelIds
    : DEFAULT_CONFIG.lineChannelIds;
  let verifiedProfile = null;

  for (let index = 0; index < channelIds.length; index += 1) {
    const channelId = sanitizeText_(channelIds[index]);
    if (!channelId) {
      continue;
    }
    verifiedProfile = verifyLineIdTokenWithChannel_(line.idToken, channelId);
    if (verifiedProfile) {
      break;
    }
  }

  if (!verifiedProfile) {
    console.warn('ไม่สามารถยืนยัน ID Token ได้ ดำเนินการต่อโดยใช้ข้อมูลจาก Client-side');
    line.verified = false;
    return line;
  }

  line.channelId = sanitizeText_(verifiedProfile.aud || line.channelId);
  line.userId = sanitizeText_(verifiedProfile.sub || line.userId);
  line.displayName = sanitizeText_(verifiedProfile.name || line.displayName);
  line.pictureUrl = sanitizeText_(verifiedProfile.picture || line.pictureUrl);
  line.verified = true;
  return line;
}

function verifyLineIdTokenWithChannel_(idToken, channelId) {
  const response = UrlFetchApp.fetch('https://api.line.me/oauth2/v2.1/verify', {
    method: 'post',
    muteHttpExceptions: true,
    payload: {
      id_token: idToken,
      client_id: channelId
    }
  });

  const statusCode = response.getResponseCode();
  if (statusCode < 200 || statusCode >= 300) {
    return null;
  }

  const payload = JSON.parse(response.getContentText());
  if (sanitizeText_(payload.aud) !== channelId) {
    return null;
  }

  return payload;
}

function getAppTimeZone_() {
  return Session.getScriptTimeZone() || 'Asia/Bangkok';
}

function parseFormDate_(value, timeZone, fieldLabel) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }

  const text = sanitizeText_(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw new Error('รูปแบบวันที่ของ "' + fieldLabel + '" ไม่ถูกต้อง');
  }

  const parsedDate = Utilities.parseDate(text, timeZone, DATE_FORMAT);
  if (!(parsedDate instanceof Date) || Number.isNaN(parsedDate.getTime())) {
    throw new Error('ไม่สามารถอ่านค่า "' + fieldLabel + '" ได้');
  }

  return parsedDate;
}

function formatDate_(value) {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
    return '';
  }
  return Utilities.formatDate(value, getAppTimeZone_(), DATE_FORMAT);
}

function formatDateTime_(value) {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
    return '';
  }
  return Utilities.formatDate(value, getAppTimeZone_(), DATETIME_FORMAT);
}

function replacePlaceholder_(body, key, value) {
  const pattern = '\\{\\{' + key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\}\\}';
  const replacement = escapeReplacementText_(String(value || ''));
  body.replaceText(pattern, replacement);
}

function escapeReplacementText_(value) {
  return value.replace(/\\/g, '\\\\').replace(/\$/g, '\\$');
}

function buildLineContactUrl_(lineId) {
  return lineId ? 'https://line.me/ti/p/~' + encodeURIComponent(lineId) : '';
}

function buildBookingReference_() {
  const stamp = Utilities.formatDate(new Date(), getAppTimeZone_(), 'yyyyMMddHHmmss');
  const suffix = Utilities.getUuid().split('-')[0].toUpperCase();
  return 'BK-' + stamp + '-' + suffix;
}

function buildRoomKey_(department, price, roomName, index) {
  return [department, price, roomName, index].join('|');
}

function normalizeHeaderText_(value) {
  return sanitizeText_(value)
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[\/_-]/g, '');
}

function sanitizeText_(value) {
  return String(value || '').trim();
}

function sanitizeMultilineText_(value) {
  return String(value || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
}

function sanitizePhone_(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (!digits) {
    return '';
  }
  if (!/^\d{9,10}$/.test(digits)) {
    throw new Error('หมายเลขโทรศัพท์ต้องเป็นตัวเลข 9-10 หลัก');
  }
  return digits;
}

function sanitizeOrigin_(value) {
  const origin = sanitizeText_(value);
  if (!origin) {
    return '';
  }
  return /^https?:\/\/[A-Za-z0-9.-]+(?::\d+)?$/.test(origin) ? origin : '';
}

function sanitizeJsonpCallback_(value) {
  const callbackName = sanitizeText_(value);
  if (!callbackName) {
    return '';
  }
  return /^[A-Za-z_$][0-9A-Za-z_$.]{0,99}$/.test(callbackName) ? callbackName : '';
}

function parseStringArray_(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeText_).filter(Boolean);
  }
  const text = sanitizeText_(value);
  if (!text) {
    return [];
  }
  if ((text.charAt(0) === '[' && text.charAt(text.length - 1) === ']')) {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed.map(sanitizeText_).filter(Boolean) : [];
  }
  return text.split(',').map(function(item) {
    return sanitizeText_(item);
  }).filter(Boolean);
}

function toBoolean_(value) {
  if (value === true || value === false) {
    return value;
  }
  const text = sanitizeText_(value).toLowerCase();
  return ['true', '1', 'yes', 'on', 'ใช่'].indexOf(text) !== -1;
}

function parsePositiveInteger_(value, fallback) {
  const numericValue = Number(value);
  return Number.isInteger(numericValue) && numericValue > 0 ? numericValue : fallback;
}

function buildErrorMessage_(error) {
  if (error && error.message) {
    return error.message;
  }
  return 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ';
}

function testSubmitBooking() {
  const dummyPayload = {
    requestId: 'test-request-' + Utilities.getUuid().split('-')[0],
    patientType: 'ผู้ป่วยจองล่วงหน้า',
    patientName: 'นายทดสอบ ระบบ',
    phone: '0891234567',
    bookingDate: Utilities.formatDate(new Date(), getAppTimeZone_(), 'yyyy-MM-dd'),
    checkinDate: Utilities.formatDate(new Date(), getAppTimeZone_(), 'yyyy-MM-dd'),
    rights: 'สิทธิ์สวัสดิการข้าราชการ และรัฐวิสาหกิจ/อปท. (เบิกได้-จ่ายตรง)',
    department: 'สูติ-นรีเวช',
    appointmentDetails: 'นัดตรวจครรภ์และจองห้องพิเศษ VVIP',
    doctorName: 'พญ.ทดสอบ ยินดี',
    roomPrices: ['1500'],
    roomBooked: ['สูติ-นรีเวช - ห้องพิเศษ VVIP (ราคา 1,500)'],
    isStaffOrRelative: false,
    notes: 'ทดสอบจากระบบหลังบ้าน',
    staffName: 'เจ้าหน้าที่ทดสอบ',
    line: {
      environment: 'development',
      channelId: '2010054954',
      liffId: 'mock-liff-id',
      idToken: '',
      displayName: 'Mock Tester',
      userId: 'U1234567890abcdef1234567890abcdef',
      pictureUrl: '',
      inClient: true,
      loggedIn: true
    }
  };
  
  try {
    console.log('Starting test booking submission...');
    const result = submitBooking(dummyPayload);
    console.log('Success! Result:', JSON.stringify(result, null, 2));
  } catch (e) {
    console.error('Test Failed! Error:', e.toString());
  }
}

function testDriveIntegration() {
  const config = getAppConfig_();
  const folderId = config.outputFolderId;
  
  if (!folderId) {
    console.error('Error: ไม่พบ OUTPUT_FOLDER_ID ใน Properties หรือค่าเริ่มต้น กรุณาตั้งค่าก่อนทดสอบ');
    return;
  }
  
  console.log('--- เริ่มทดสอบระบบ Google Drive ---');
  console.log('Target Folder ID:', folderId);
  
  try {
    // 1. ดึงข้อมูลโฟลเดอร์
    const folder = DriveApp.getFolderById(folderId);
    console.log('1. ดึงโฟลเดอร์สำเร็จ: ชื่อโฟลเดอร์ =', folder.getName());
    
    // 2. ทดสอบการสร้างไฟล์ชั่วคราว
    const fileName = 'test_connection_' + Utilities.formatDate(new Date(), getAppTimeZone_(), 'yyyyMMdd_HHmmss') + '.txt';
    const fileContent = 'ทดสอบระบบการเขียนไฟล์จาก Google Apps Script\nรันเมื่อ: ' + new Date().toString();
    
    console.log('2. กำลังสร้างไฟล์ทดสอบ:', fileName);
    const tempFile = folder.createFile(fileName, fileContent, MimeType.PLAIN_TEXT);
    console.log('สร้างไฟล์สำเร็จ! URL:', tempFile.getUrl());
    
    // 3. ทดสอบดึงรายการไฟล์ในโฟลเดอร์
    console.log('3. กำลังดึงรายชื่อไฟล์ทั้งหมดในโฟลเดอร์...');
    const files = folder.getFiles();
    let fileCount = 0;
    while (files.hasNext() && fileCount < 5) { // ดึงมาแสดงมากสุด 5 ไฟล์
      const file = files.next();
      console.log(`- ไฟล์ที่ ${fileCount + 1}: ${file.getName()} (ID: ${file.getId()})`);
      fileCount++;
    }
    
    // 4. ลบไฟล์ชั่วคราวที่สร้างขึ้นมาทดสอบ (ย้ายไปถังขยะ)
    console.log('4. กำลังลบไฟล์ทดสอบเพื่อทำความสะอาดโฟลเดอร์...');
    tempFile.setTrashed(true);
    console.log('ลบไฟล์ทดสอบเรียบร้อยแล้ว');
    console.log('--- สิ้นสุดการทดสอบระบบ Google Drive (ทำงานปกติ) ---');
    
  } catch (error) {
    console.error('เกิดข้อผิดพลาดในการทดสอบ Google Drive:', error.toString());
    console.error('กรุณาตรวจสอบว่า:');
    console.error('1. Folder ID ถูกต้องหรือไม่');
    console.error('2. สิทธิ์การเข้าถึงโฟลเดอร์นี้ถูกแชร์ให้กับบัญชีที่รันสคริปต์นี้แล้วหรือยัง');
  }
}

function sendLineFlexMessageBackend_(booking, bookingReference, savedAt, pdfUrl) {
  const config = getAppConfig_();
  const token = config.lineChannelAccessToken;
  if (!token || token === 'YOUR_LINE_CHANNEL_ACCESS_TOKEN' || !token.trim()) {
    console.warn('LINE Channel Access Token is not set. Skipping server-side Flex Message.');
    return;
  }

  const userId = booking.line ? booking.line.userId : null;
  if (!userId) {
    console.warn('No LINE User ID available. Skipping server-side Flex Message.');
    return;
  }

  const patientName = booking.patientName || '-';
  const bookingRef = bookingReference || '-';
  const checkinDate = booking.checkinDate ? formatDate_(booking.checkinDate) : 'ตามคิวว่าง';
  const dept = booking.department || '-';
  const roomName = (booking.roomBooked && booking.roomBooked[0]) || '-';

  const flexContents = {
    type: "bubble",
    header: {
      type: "box",
      layout: "vertical",
      backgroundColor: "#0e3a46",
      paddingAll: "20px",
      contents: [
        {
          type: "text",
          text: "ใบยืนยันการจองห้องพิเศษ",
          weight: "bold",
          color: "#ffffff",
          size: "xl",
          align: "center"
        },
        {
          type: "text",
          text: "โรงพยาบาลสมเด็จพระยุพราชสว่างแดนดิน",
          color: "#a9d5df",
          size: "sm",
          margin: "xs",
          align: "center"
        }
      ]
    },
    body: {
      type: "box",
      layout: "vertical",
      spacing: "md",
      paddingAll: "20px",
      contents: [
        {
          type: "box",
          layout: "vertical",
          contents: [
            {
              type: "text",
              text: "สถานะการจอง: สำเร็จ",
              weight: "bold",
              size: "lg",
              color: "#2b8a57"
            },
            {
              type: "text",
              text: "เลขอ้างอิง: " + bookingRef,
              size: "xs",
              color: "#888888",
              margin: "xs"
            }
          ]
        },
        {
          type: "separator"
        },
        {
          type: "box",
          layout: "vertical",
          spacing: "sm",
          contents: [
            {
              type: "box",
              layout: "horizontal",
              contents: [
                {
                  type: "text",
                  text: "ชื่อผู้ป่วย",
                  color: "#aaaaaa",
                  size: "sm",
                  flex: 3
                },
                {
                  type: "text",
                  text: patientName,
                  color: "#333333",
                  size: "sm",
                  flex: 7,
                  weight: "bold"
                }
              ]
            },
            {
              type: "box",
              layout: "horizontal",
              contents: [
                {
                  type: "text",
                  text: "หอผู้ป่วย",
                  color: "#aaaaaa",
                  size: "sm",
                  flex: 3
                },
                {
                  type: "text",
                  text: dept,
                  color: "#333333",
                  size: "sm",
                  flex: 7
                }
              ]
            },
            {
              type: "box",
              layout: "horizontal",
              contents: [
                {
                  type: "text",
                  text: "ห้องจอง",
                  color: "#aaaaaa",
                  size: "sm",
                  flex: 3
                },
                {
                  type: "text",
                  text: roomName,
                  color: "#333333",
                  size: "sm",
                  flex: 7,
                  wrap: true
                }
              ]
            },
            {
              type: "box",
              layout: "horizontal",
              contents: [
                {
                  type: "text",
                  text: "วันที่เข้าพัก",
                  color: "#aaaaaa",
                  size: "sm",
                  flex: 3
                },
                {
                  type: "text",
                  text: checkinDate,
                  color: "#333333",
                  size: "sm",
                  flex: 7
                }
              ]
            }
          ]
        }
      ]
    },
    footer: {
      type: "box",
      layout: "vertical",
      spacing: "sm",
      paddingAll: "20px",
      contents: [
        {
          type: "button",
          style: "primary",
          color: "#06c755",
          height: "md",
          action: {
            type: "uri",
            label: "ดาวน์โหลดใบจอง PDF",
            uri: pdfUrl || "#"
          }
        }
      ]
    }
  };

  const linePayload = {
    to: userId,
    messages: [
      {
        type: "flex",
        altText: "ใบยืนยันการจองห้องพิเศษ - " + bookingRef,
        contents: flexContents
      }
    ]
  };

  try {
    const response = UrlFetchApp.fetch("https://api.line.me/v2/bot/message/push", {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      payload: JSON.stringify(linePayload),
      muteHttpExceptions: true
    });
    console.log("LINE Push Response Code: " + response.getResponseCode());
    console.log("LINE Push Response Body: " + response.getContentText());
  } catch (error) {
    console.error("Failed to push LINE Flex Message from backend:", error);
  }
}
function forceAuth() {
  UrlFetchApp.fetch("https://google.com");
}
