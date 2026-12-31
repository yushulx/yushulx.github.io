/*
 * SymbolGen Generator — showcases all 102 live samples of the SymbolGen WebAssembly SDK:
 * 62 barcode/2D samples (the 61 symbologies plus a Dense QR variant), 12 structured payload profiles, 12 document templates,
 * 14 machine-readable marks/test charts and 2 Art QR styles. Everything is rendered
 * locally in the browser through window.SymbolGen.
 */
(function () {
    'use strict';

    var T = window.SymbolGenTools;

    var SYM_FAMILIES = [
        { key: '2d', label: '2D Matrix' },
        { key: 'stacked', label: 'Stacked 2D' },
        { key: 'gs1', label: 'GS1 & DataBar' },
        { key: 'retail', label: 'Retail 1D' },
        { key: 'linear', label: 'Logistics & General 1D' },
        { key: 'postal', label: 'Postal' },
        { key: 'special', label: 'Specialized' }
    ];

    var FAMILY_LABELS = {};
    SYM_FAMILIES.forEach(function (family) { FAMILY_LABELS[family.key] = family.label; });

    var TYPE_META = {
        symbology: { tab: 'Symbologies', short: 'Symbology', pill: 'Symbology', unit: 'symbologies' },
        payload: { tab: 'Payloads', short: 'Payload', pill: 'Structured Payload', unit: 'payload profiles' },
        template: { tab: 'Templates', short: 'Template', pill: 'Document Template', unit: 'document templates' },
        mark: { tab: 'Marks', short: 'Mark', pill: 'Mark & Test Image', unit: 'marks and test charts' },
        artqr: { tab: 'Art QR', short: 'Art QR', pill: 'Art QR', unit: 'art QR samples' }
    };

    var TYPE_ORDER = ['symbology', 'payload', 'template', 'mark', 'artqr'];

    var MATRIX_OPTS = { scale: 8, paddingwidth: 8, paddingheight: 8 };
    var LINEAR_OPTS = { scale: 4, height: 16, includetext: true, paddingwidth: 10, paddingheight: 6 };

    // ---- 61 symbologies + Dense QR variant --------------------------------------------
    var SYMBOLOGY_ITEMS = [
        {
            id: 'qrcode', name: 'QR Code', family: '2d',
            desc: 'ISO/IEC 18004 Model 2 QR code with selectable error correction (L/M/Q/H) and versions 1-40.',
            text: 'https://yushulx.me/tools/symbolgen/',
            options: Object.assign({}, MATRIX_OPTS, { ecLevel: 'H', scale: 7, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'qrcode', uid: 'denseqr', name: 'Dense QR', family: '2d',
            desc: 'High-density QR Code at version 40: 177 x 177 modules and 46 alignment patterns, encoding a 328-character UPI-style payment link of the kind widely used in India.',
            text: 'upi://pay?pa=symbolgen.store@okaxis&pn=SymbolGen%20Demo%20Store&mc=5411&tid=SG2026123100001&tr=SGUPI2026123100000000125&tn=Order%20SG-2026-00125%20SymbolGen%20UPI%20payment%20demo&am=1250.00&cu=INR&url=https%3A%2F%2Fyushulx.me%2Ftools%2Fsymbolgen%2F&sign=MEUCIQDdemoSignaturePlaceholderForHighDensityQRCodeSample0123456789ABCDEF',
            options: Object.assign({}, MATRIX_OPTS, { ecLevel: 'L', version: 40, scale: 3, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'microqrcode', name: 'Micro QR Code', family: '2d',
            desc: 'Compact QR family (M1-M4) for small labels with limited space.',
            text: 'SG-2026',
            options: Object.assign({}, MATRIX_OPTS, { scale: 12, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'datamatrix', name: 'Data Matrix ECC200', family: '2d',
            desc: 'ISO/IEC 16022 square Data Matrix with Reed-Solomon error correction.',
            text: 'SYMBOLGEN-DM-2026',
            options: Object.assign({}, MATRIX_OPTS, { scale: 10, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'datamatrixrectangular', name: 'Rectangular Data Matrix', family: '2d',
            desc: 'DMRE rectangular Data Matrix sizes for narrow or curved label areas.',
            text: 'SYMBOLGEN-RECT',
            options: Object.assign({}, MATRIX_OPTS, { scale: 10, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'azteccode', name: 'Aztec Code', family: '2d',
            desc: 'ISO/IEC 24778 Aztec code in full, compact and Aztec Rune formats.',
            text: 'SymbolGen Aztec Code 2026',
            options: Object.assign({}, MATRIX_OPTS, { scale: 9, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'maxicode', name: 'MaxiCode', family: '2d',
            desc: 'UPS-style hexagonal grid with a central finder bullseye for high-speed parcel sorting.',
            text: 'SymbolGen MaxiCode 2026',
            options: Object.assign({}, MATRIX_OPTS, { scale: 5, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'dotcode', name: 'DotCode', family: '2d',
            desc: 'Dot-based 2D code designed for high-speed industrial printing.',
            text: 'SymbolGen-DotCode',
            options: Object.assign({}, MATRIX_OPTS, { scale: 8, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'rmqr', name: 'rMQR Code', family: '2d',
            desc: 'ISO/IEC 23941 rectangular Micro QR with 32 sizes from R7x43 to R17x139.',
            text: 'https://yushulx.me/tools/symbolgen/',
            options: Object.assign({}, MATRIX_OPTS, { scale: 8, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'hanxin', name: 'Han Xin Code', family: '2d',
            desc: 'GB/T 21049 Chinese national 2D code with four error correction levels.',
            text: 'SymbolGen Han Xin 2026',
            options: Object.assign({}, MATRIX_OPTS, { scale: 9, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'gridmatrix', name: 'Grid Matrix', family: '2d',
            desc: 'GB/T 27766 2D grid code with multi-layer data capacity.',
            text: 'SymbolGen Grid Matrix',
            options: Object.assign({}, MATRIX_OPTS, { scale: 8, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'pdf417', name: 'PDF417', family: 'stacked',
            desc: 'Stacked 2D barcode with configurable columns, rows and error correction, widely used on driver licences and boarding passes.',
            text: 'SYMBOLGEN PDF417 DEMO 2026',
            options: Object.assign({}, MATRIX_OPTS, { columns: 4, ecLevel: 4, scale: 5, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'micropdf417', name: 'MicroPDF417', family: 'stacked',
            desc: 'Compact stacked barcode for space-constrained labels and variable-length identifiers.',
            text: 'MICRO-PDF417',
            options: Object.assign({}, MATRIX_OPTS, { scale: 8, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'gs1qrcode', name: 'GS1 QR Code', family: 'gs1',
            desc: 'GS1 QR Code with FNC1 in first position for GS1 Application Identifier element strings.',
            text: '(01)09506000134352(10)L2601A',
            options: Object.assign({}, MATRIX_OPTS, { scale: 9, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'gs1dlqrcode', name: 'GS1 Digital Link QR', family: 'gs1',
            desc: 'GS1 Digital Link URI encoded in a QR Code for consumer-facing product and batch data.',
            text: 'https://example.com/01/09506000134352?10=L2601A',
            options: Object.assign({}, MATRIX_OPTS, { scale: 7, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'gs1datamatrix', name: 'GS1 Data Matrix', family: 'gs1',
            desc: 'GS1 Data Matrix for healthcare, retail and logistics labels with GS1 element strings.',
            text: '(01)09506000134352(17)261231(10)L2601A',
            options: Object.assign({}, MATRIX_OPTS, { scale: 10, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'gs1dldatamatrix', name: 'GS1 Digital Link Data Matrix', family: 'gs1',
            desc: 'GS1 Digital Link URI encoded in a Data Matrix with qualifiers and query elements.',
            text: 'https://example.com/01/09506000134352?10=L2601A',
            options: Object.assign({}, MATRIX_OPTS, { scale: 8, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'gs1dotcode', name: 'GS1 DotCode', family: 'gs1',
            desc: 'GS1 DotCode for high-speed industrial printing with GS1 Application Identifiers.',
            text: '(01)09506000134352(10)L2601A',
            options: Object.assign({}, MATRIX_OPTS, { scale: 9, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'gs1-128', name: 'GS1-128', family: 'gs1',
            desc: 'GS1-128 (UCC/EAN-128) Code 128 profile with AIM identifier ]C1 for logistics labels.',
            text: '(01)09506000134352(10)L2601A',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'gs1-128composite', name: 'GS1-128 Composite', family: 'gs1',
            desc: 'GS1-128 linear code paired with a CC-A, CC-B or CC-C composite component.',
            text: '(01)09506000134352|(10)L2601A',
            options: Object.assign({}, MATRIX_OPTS, { scale: 4, height: 14, paddingwidth: 6, paddingheight: 6 })
        },
        {
            id: 'gs1composite', name: 'GS1 Composite', family: 'gs1',
            desc: 'Generic GS1 Composite: EAN/UPC, DataBar or GS1-128 linear component plus a CC-A or CC-B component.',
            text: 'ean13|4006381333931|(10)L2601A',
            options: Object.assign({}, MATRIX_OPTS, { scale: 5, height: 14, paddingwidth: 6, paddingheight: 6 })
        },
        {
            id: 'databaromni', name: 'GS1 DataBar Omnidirectional', family: 'gs1',
            desc: 'GS1 DataBar Omnidirectional (RSS-14) for retail point-of-sale scanning.',
            text: '(01)09506000134352',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'databartruncated', name: 'GS1 DataBar Truncated', family: 'gs1',
            desc: 'GS1 DataBar Truncated with reduced bar height for small packages.',
            text: '(01)09506000134352',
            options: Object.assign({}, LINEAR_OPTS, { height: 10 })
        },
        {
            id: 'databarstacked', name: 'GS1 DataBar Stacked', family: 'gs1',
            desc: 'GS1 DataBar Stacked, arranged in two rows for narrow labels.',
            text: '(01)09506000134352',
            options: Object.assign({}, MATRIX_OPTS, { scale: 7, paddingwidth: 6, paddingheight: 6 })
        },
        {
            id: 'databarstackedomni', name: 'GS1 DataBar Stacked Omni', family: 'gs1',
            desc: 'GS1 DataBar Stacked Omnidirectional for both handheld and omnidirectional scanners.',
            text: '(01)09506000134352',
            options: Object.assign({}, MATRIX_OPTS, { scale: 7, paddingwidth: 6, paddingheight: 6 })
        },
        {
            id: 'databarlimited', name: 'GS1 DataBar Limited', family: 'gs1',
            desc: 'GS1 DataBar Limited for small item-level GTINs starting with indicator digit 0 or 1.',
            text: '(01)09506000134352',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'databarexpanded', name: 'GS1 DataBar Expanded', family: 'gs1',
            desc: 'GS1 DataBar Expanded carrying additional Application Identifiers such as weight and expiry.',
            text: '(01)09506000134352(10)L2601A',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'databarexpandedstacked', name: 'DataBar Expanded Stacked', family: 'gs1',
            desc: 'GS1 DataBar Expanded Stacked, wrapping expanded data across multiple rows.',
            text: '(01)09506000134352(10)L2601A',
            options: Object.assign({}, MATRIX_OPTS, { scale: 4, paddingwidth: 6, paddingheight: 6 })
        },
        {
            id: 'itf14', name: 'ITF-14', family: 'gs1',
            desc: 'ITF-14 logistics shipping container code (GTIN-14) in Interleaved 2 of 5.',
            text: '09506000134352',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'ean13', name: 'EAN-13', family: 'retail',
            desc: 'EAN-13 retail product barcode; check digit validated or appended automatically.',
            text: '5901234123457',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'ean8', name: 'EAN-8', family: 'retail',
            desc: 'EAN-8 compact retail barcode for small packages.',
            text: '96385074',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'upca', name: 'UPC-A', family: 'retail',
            desc: 'UPC-A 12-digit product barcode for North American retail.',
            text: '036000291452',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'upce', name: 'UPC-E', family: 'retail',
            desc: 'UPC-E zero-suppressed 8-digit UPC for small retail packages.',
            text: '01234565',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'ean2', name: 'EAN-2 Add-on', family: 'retail',
            desc: 'EAN-2 supplemental add-on, typically used for magazine issue numbers.',
            text: '12',
            options: Object.assign({}, LINEAR_OPTS, { scale: 6 })
        },
        {
            id: 'ean5', name: 'EAN-5 Add-on', family: 'retail',
            desc: 'EAN-5 supplemental add-on, commonly used for suggested retail price.',
            text: '12345',
            options: Object.assign({}, LINEAR_OPTS, { scale: 5 })
        },
        {
            id: 'code128', name: 'Code 128', family: 'linear',
            desc: 'Code 128 with automatic subset selection (A/B/C) for general-purpose alphanumeric data.',
            text: 'SG-2026-0001',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'code128a', name: 'Code 128-A', family: 'linear',
            desc: 'Code 128 subset A for uppercase alphanumeric data and control characters.',
            text: 'SYMBOLGEN 128A',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'code128b', name: 'Code 128-B', family: 'linear',
            desc: 'Code 128 subset B for full ASCII text.',
            text: 'SymbolGen-128B!',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'code128c', name: 'Code 128-C', family: 'linear',
            desc: 'Code 128 subset C for compact numeric pairs.',
            text: '0123456789',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'code39', name: 'Code 39', family: 'linear',
            desc: 'Code 39 alphanumeric barcode widely used in industrial and inventory labels.',
            text: 'SYMBOLGEN-39',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'code93', name: 'Code 93', family: 'linear',
            desc: 'Code 93 compact alphanumeric barcode with two check characters.',
            text: 'SYMBOLGEN 93',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'rationalizedCodabar', name: 'Codabar', family: 'linear',
            desc: 'Codabar (NW-7) for libraries, blood banks and courier waybills.',
            text: 'A123456789A',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'interleaved2of5', name: 'Interleaved 2 of 5', family: 'linear',
            desc: 'Interleaved 2 of 5 numeric barcode for logistics and warehousing.',
            text: '1234567890',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'msi', name: 'MSI Plessey', family: 'linear',
            desc: 'MSI Plessey numeric barcode with optional check digit for retail shelf labels.',
            text: '12345678',
            options: Object.assign({}, LINEAR_OPTS, { includeCheck: true })
        },
        {
            id: 'industrial2of5', name: 'Industrial 2 of 5', family: 'linear',
            desc: 'Industrial (Standard) 2 of 5 numeric barcode.',
            text: '1234567890',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'matrix2of5', name: 'Matrix 2 of 5', family: 'linear',
            desc: 'Matrix 2 of 5 numeric barcode for warehouse and industrial use.',
            text: '1234567890',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'iata2of5', name: 'IATA 2 of 5', family: 'linear',
            desc: 'IATA 2 of 5 numeric barcode (Industrial 2 of 5 digits with IATA start/stop patterns) for air cargo and airline documents.',
            text: '17245210983',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'telepen', name: 'Telepen', family: 'linear',
            desc: 'Telepen full ASCII barcode with optional compressed numeric mode.',
            text: 'SYMBOLGEN-TELEPEN',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'royalmail', name: 'Royal Mail RM4SCC', family: 'postal',
            desc: 'Royal Mail RM4SCC four-state customer barcode for UK mail sorting.',
            text: 'SN34RD1A',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'postnet', name: 'USPS POSTNET', family: 'postal',
            desc: 'USPS POSTNET four-state barcode for ZIP Code delivery routing.',
            text: '95014',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'planet', name: 'USPS PLANET', family: 'postal',
            desc: 'USPS PLANET four-state barcode for mail tracking and delivery confirmation.',
            text: '12345678901',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'onecode', name: 'USPS Intelligent Mail', family: 'postal',
            desc: 'USPS Intelligent Mail (OneCode) four-state barcode for tracking and routing.',
            text: '0123456709498765432101234567891',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'kix', name: 'Royal Mail KIX', family: 'postal',
            desc: 'Royal Mail KIX four-state barcode for UK customer mail.',
            text: 'BX11LT1A',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'auspost', name: 'Australia Post 4-State', family: 'postal',
            desc: 'Australia Post 4-State barcode for domestic mail and parcel routing.',
            text: '1134567890',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'mailmark', name: 'Royal Mail Mailmark 2D', family: 'postal',
            desc: 'Royal Mail Mailmark 2D (CMDM) Data Matrix-based barcode for business mail.',
            text: 'JGB 012100123412345678AB19XY1A 0',
            options: Object.assign({}, MATRIX_OPTS, { scale: 10, paddingwidth: 4, paddingheight: 4 })
        },
        {
            id: 'japanpost', name: 'Japan Post 4-State', family: 'postal',
            desc: 'Japan Post 4-state customer barcode (Kasutama) for postal addresses.',
            text: '1234567',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'fim', name: 'USPS FIM', family: 'postal',
            desc: 'USPS Facing Identification Mark (A-E) printed beside business reply mail.',
            text: 'A',
            options: Object.assign({}, LINEAR_OPTS, { scale: 6 })
        },
        {
            id: 'pharmacode', name: 'Pharmacode', family: 'special',
            desc: 'Laetus Pharmacode single-track barcode for pharmaceutical packaging.',
            text: '123456',
            options: Object.assign({}, LINEAR_OPTS, { scale: 5, height: 20 })
        },
        {
            id: 'pharmacode2', name: 'Pharmacode Two-Track', family: 'special',
            desc: 'Pharmacode Two-Track barcode for small pharmaceutical packages.',
            text: '123456',
            options: Object.assign({}, MATRIX_OPTS, { scale: 8, paddingwidth: 6, paddingheight: 6 })
        },
        {
            id: 'code11', name: 'Code 11', family: 'special',
            desc: 'Code 11 (USD-8) numeric barcode with optional check digits.',
            text: '123456789',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'code32', name: 'Code 32', family: 'special',
            desc: 'Italian Code 32 pharmacode for pharmaceutical products.',
            text: '12345678',
            options: Object.assign({}, LINEAR_OPTS)
        },
        {
            id: 'patch', name: 'Kodak PATCH Code', family: 'special',
            desc: 'TWAIN / Kodak PATCH code (Patch 1, 2, 3, 4, 6 and T) for document scanner separation sheets.',
            text: 'Patch 2',
            options: Object.assign({}, LINEAR_OPTS, { scale: 6, height: 14 })
        }
    ];

    // ---- 12 structured payload profiles ---------------------------------------------
    var MRZ_RECORD = {
        format: 'td3', issuingState: 'UTO', surname: 'ERIKSSON', givenNames: 'ANNA MARIA',
        documentNumber: 'L898902C3', nationality: 'UTO', birthDate: '740812', sex: 'F',
        expiryDate: '120415', optionalData: 'ZE184226B'
    };

    var PAYLOAD_ITEMS = [
        {
            id: 'gs1', name: 'GS1 Element String', featured: false,
            desc: 'GS1 Application Identifier element string with GTIN, lot and expiry, validated with mod-10 check digits and Digital Link helpers.',
            fields: { gtin: '09506000134352', lot: 'L2601A', expiryDate: '281130' },
            carrier: 'gs1-128',
            carrierOptions: { scale: 4, height: 16, includetext: true, paddingwidth: 10, paddingheight: 6 }
        },
        {
            id: 'aamva', name: 'AAMVA DL/ID Payload', featured: false,
            desc: 'AAMVA v8/v9/v10 driver licence and ID payload with header, subfile designators and jurisdiction validation.',
            fields: { jurisdiction: 'CA', firstName: 'JANE', lastName: 'DOE', birthDate: '01011990', expiryDate: '01012030' },
            carrier: 'pdf417',
            carrierOptions: { scale: 3, columns: 10, ecLevel: 3, paddingwidth: 4, paddingheight: 6 }
        },
        {
            id: 'bcbp', name: 'IATA BCBP Boarding Pass', featured: false,
            desc: 'IATA Resolution 792 bar-coded boarding pass payload with flight legs, seat and sequence, plus optional ECDSA signing.',
            fields: {
                passengerName: 'MUTHONI/SOFIA', pnr: 'EXWWJR',
                legs: [{ from: 'LHR', to: 'ATL', carrier: 'BA', flightNumber: '245', julianDate: '045', seat: '18A', sequence: '0025' }]
            },
            carrier: 'pdf417',
            carrierOptions: { scale: 3, columns: 12, ecLevel: 3, paddingwidth: 4, paddingheight: 6 }
        },
        {
            id: 'emv', name: 'EMVCo Payment QR', featured: false,
            desc: 'EMVCo Merchant-Presented Mode TLV payload with CRC-16/CCITT-FALSE, plus consumer-presented (CPM) support.',
            fields: {
                pointOfInitiation: '12', merchantName: 'SymbolGen Coffee', merchantCity: 'Beijing',
                mcc: '5411', currency: '156', country: 'CN', amount: '12.50', guid: 'A0000000031010'
            },
            carrier: 'qrcode',
            carrierOptions: { scale: 7, ecLevel: 'M', paddingwidth: 4, paddingheight: 4 }
        },
        {
            id: 'vin', name: 'VIN (ISO 3779)', featured: false,
            desc: 'Vehicle Identification Number builder and analyser with FMVSS 115 check digit, model-year candidates and fix hints.',
            fields: { wmi: '1HG', vds: 'CM826', year: '2003', plant: 'A', serial: '004352' },
            carrier: 'code39',
            carrierOptions: { scale: 3, height: 16, includetext: true, paddingwidth: 8, paddingheight: 6 }
        },
        {
            id: 'mrz', name: 'MRZ (ICAO 9303)', featured: true,
            desc: 'Machine Readable Zone builder for TD1, TD2, TD3, MRVA and MRVB documents with check digits, composite checks and ICAO transliteration.',
            fields: MRZ_RECORD,
            carrier: 'qrcode',
            carrierOptions: { scale: 5, ecLevel: 'M', paddingwidth: 4, paddingheight: 4 }
        },
        {
            id: 'taxstamp', name: 'Tax Stamp Payload', featured: false,
            desc: 'Synthetic excise tax-stamp payloads (TS1, GS1, EU 2018/574 unit and aggregated) with detection and validation.',
            fields: { profile: 'eu-unit', issuerCode: 'TESTEU', serial: 'TST000001', productCode: '42Gf', stampDate: '2026-03-07', stampHour: '14' },
            carrier: 'datamatrix',
            carrierOptions: { scale: 5, paddingwidth: 4, paddingheight: 4 }
        },
        {
            id: 'vcard', name: 'vCard Contact', featured: false,
            desc: 'vCard 2.1/3.0/4.0 contact payload with escaping, 75-byte folding, QR capacity hints and parsing.',
            fields: { givenName: 'Ada', familyName: 'Lovelace', company: 'Analytical Engines', email: 'ada@example.com', phone: '+44 20 7946 0958' },
            carrier: 'qrcode',
            carrierOptions: { scale: 7, ecLevel: 'M', paddingwidth: 4, paddingheight: 4 }
        },
        {
            id: 'ndef', name: 'NFC NDEF Message', featured: false,
            desc: 'NFC Forum NDEF messages (URI, Text, MIME, Smart Poster, AAR, external, multi-record) as Base64 or hex text.',
            fields: { kind: 'uri', uri: 'https://www.example.com' },
            carrier: 'qrcode',
            carrierOptions: { scale: 5, ecLevel: 'M', paddingwidth: 4, paddingheight: 4 }
        },
        {
            id: 'hibcc', name: 'HIBCC Primary Data', featured: false,
            desc: 'Health Industry Bar Code primary data string +LIC+PCN with mod-43 check character for medical device labels.',
            fields: { lic: 'A123', productNumber: 'BJC5D6E71' },
            carrier: 'code128',
            carrierOptions: { scale: 3, height: 16, includetext: true, paddingwidth: 8, paddingheight: 6 }
        },
        {
            id: 'isbt128', name: 'ISBT 128 Data Content', featured: false,
            desc: 'ISBT 128 blood and tissue product data content with donation number, product code, expiry and mod-1023 check value.',
            fields: { din: 'A999923456789', productCode: 'E0331V1', expiryDate: '271231', collectionDate: '261215' },
            carrier: 'code128',
            carrierOptions: { scale: 3, height: 16, includetext: true, paddingwidth: 8, paddingheight: 6 }
        },
        {
            id: 'uic9183', name: 'UIC 918.3 Rail Ticket', featured: false,
            desc: 'UIC 918.3 / TAP TSI rail ticket record container (U_HEAD + RCT2 layout) with optional detached ECDSA signature.',
            fields: {
                companyCode: '0080', ticketKey: 'SYMBOLGEN00000000001', editionTime: '311220261200',
                editionLanguage: 'en', international: true, specimen: true,
                layout: {
                    standard: 'RCT2',
                    fields: [
                        { line: 3, column: 2, height: 1, width: 20, format: 0, text: 'Zurich HB' },
                        { line: 5, column: 2, height: 1, width: 20, format: 1, text: 'ICE 123' },
                        { line: 7, column: 2, height: 1, width: 40, format: 0, text: '2026-12-31 12:00' }
                    ]
                }
            },
            carrier: 'azteccode',
            carrierOptions: { scale: 5, paddingwidth: 4, paddingheight: 4 }
        }
    ];

    // ---- 12 document templates --------------------------------------------------------
    var TEMPLATE_ITEMS = [
        {
            id: 'bare_symbol', name: 'Bare Symbol', previewDpi: 300,
            desc: 'Single symbol on a white canvas with physical quiet-zone margins and optional logo budget validation.',
            fields: { symbology: 'qrcode', text: 'https://yushulx.me/tools/symbolgen/', marginMm: 4, moduleMm: 0.8 }
        },
        {
            id: 'product_label', name: 'Retail Product Label', previewDpi: 300,
            desc: '70 x 45 mm shelf label with product name, price, currency and an EAN-13 barcode plus HRI.',
            fields: { widthMm: 70, heightMm: 45, name: 'Coffee 500 g', price: '4.99', currency: 'USD', symbology: 'ean13', text: '5901234123457' }
        },
        {
            id: 'gs1_shipping_label', name: 'GS1 Shipping Label', previewDpi: 150,
            desc: '100 x 150 mm logistics label with SSCC, two GS1-128 barcodes, HRI groups and a specimen watermark.',
            fields: { sscc: '109506000000000017', recipient: 'SPECIMEN RECEIVER', destination: 'TEST DESTINATION' }
        },
        {
            id: 'gs1_sunrise_2027', name: 'GS1 Sunrise 2027 Label', previewDpi: 200,
            desc: '70 x 45 mm product label with GS1 DataMatrix, derived EAN-13 and human-readable GTIN, lot, expiry and serial.',
            fields: { gtin: '09506000134352', lot: 'L2601A', expiry: '281130', serial: 'S00000001', name: 'SymbolGen Sample', price: '4.99' }
        },
        {
            id: 'gs1_udi_label', name: 'GS1 UDI Label', previewDpi: 200,
            desc: '100 x 60 mm medical device UDI label with GS1 DataMatrix carrier and human-readable DI/PI fields.',
            fields: { gtin: '09506000134352', lot: 'L2601A', expiry: '281130', productionDate: '260307', serial: 'S00000001', manufacturer: 'SymbolGen Labs', deviceName: 'Test Device' }
        },
        {
            id: 'aamva_card', name: 'AAMVA ID Card', previewDpi: 200,
            desc: '85.6 x 54 mm driver licence / ID card layout; the front shows the card face and the back carries the AAMVA PDF417 payload.',
            fields: { side: 'front' }
        },
        {
            id: 'boarding_pass_paper', name: 'Boarding Pass (Paper)', previewDpi: 120,
            desc: '80 x 200 mm IATA BCBP boarding pass with PDF417 barcode, passenger and route grid, and specimen notice.',
            fields: {}
        },
        {
            id: 'boarding_pass_wallet', name: 'Boarding Pass (Wallet)', previewDpi: 200,
            desc: '104 x 50 mm compact mobile-wallet boarding pass with BCBP barcode, route and passenger summary.',
            fields: {}
        },
        {
            id: 'mrz_passport_page', name: 'MRZ Passport Page', previewDpi: 150, featured: true,
            desc: '125 x 88 mm passport data page with specimen field placeholders and an ICAO 9303 TD3 MRZ band.',
            fields: { record: MRZ_RECORD }
        },
        {
            id: 'mrz_id_card', name: 'MRZ ID Card', previewDpi: 200,
            desc: '85.6 x 54 mm ID card front with a three-line ICAO 9303 TD1 machine readable zone.',
            fields: { record: Object.assign({}, MRZ_RECORD, { format: 'td1' }) }
        },
        {
            id: 'mrz_visa', name: 'MRZ Visa', previewDpi: 150,
            desc: '125 x 88 mm visa sticker with specimen fields and a two-line ICAO 9303 MRVA machine readable zone.',
            fields: { record: Object.assign({}, MRZ_RECORD, { format: 'mrva' }) }
        },
        {
            id: 'tax_stamp_scene_label', name: 'Tax Stamp Label', previewDpi: 300,
            desc: '60 x 32 mm excise tax-stamp label with DataMatrix carrier and mandatory TEST ONLY / NOT A VALID TAX STAMP notices.',
            fields: { symbology: 'datamatrix', text: 'TS1|ISS=TEST-01|SER=0000000001|CAT=TOBACCO', widthMm: 60, heightMm: 32 }
        }
    ];

    // ---- 14 marks and test charts -----------------------------------------------------
    var MARK_ITEMS = [
        {
            id: 'micr', name: 'MICR Check Line', previewDpi: 120,
            desc: 'MICR line in E-13B or CMC-7 with ABA routing checksum validation and a complete check layout.',
            fields: { standard: 'e13b', routing: '021000021', account: '1234567890', checkNumber: '1001', bankName: 'SymbolGen Test Bank', payee: 'SPECIMEN PAYEE', amount: '128.45', date: '2026-12-31' }
        },
        {
            id: 'omr', name: 'OMR Answer Sheet', previewDpi: 100,
            desc: 'Printable OMR sheet with bubble geometry and ground-truth answers for optical mark recognition testing.',
            fields: { title: 'SYMBOLGEN OMR SAMPLE', questions: 15, options: 4, columns: 2, seed: 'symbolgen-demo', bubbleShape: 'circle' }
        },
        {
            id: 'checkerboard', name: 'Checkerboard Chart', previewDpi: 150,
            desc: 'Camera calibration checkerboard with inner-corner coordinates and physical square size metadata.',
            fields: { cols: 8, rows: 6, squareMm: 20, marginMm: 4 }
        },
        {
            id: 'dots', name: 'Dot Grid Target', previewDpi: 200,
            desc: 'Regular dot target with metric spacing and centre coordinates for camera calibration and alignment.',
            fields: { cols: 7, rows: 5, spacingMm: 12, dotMm: 3, marginMm: 8 }
        },
        {
            id: 'charuco', name: 'ChArUco Board', previewDpi: 150,
            desc: 'ChArUco calibration board with 4x4 markers, corner metadata and dictionary identification.',
            fields: { squaresX: 5, squaresY: 4, squareMm: 20, markerRatio: 0.72, marginMm: 6 }
        },
        {
            id: 'sfr', name: 'SFR Slanted Edge', previewDpi: 200,
            desc: 'ISO 12233-style slanted-edge target with exact edge geometry for SFR / MTF analysis.',
            fields: { sizeMm: 40, angleDeg: 5, marginMm: 6, backgroundLevel: 0.5 }
        },
        {
            id: 'grayscale', name: 'Grayscale & Color Chart', previewDpi: 100,
            desc: '21-step grayscale wedge plus a 24-patch colour reference chart for tonal and colour checks.',
            fields: { widthMm: 190, heightMm: 120, grayscaleSteps: 21 }
        },
        {
            id: 'distortion_grid', name: 'Distortion Grid', previewDpi: 150,
            desc: 'Metric grid target with intersection coordinates for lens distortion and geometric calibration.',
            fields: { cols: 10, rows: 8, spacingMm: 10, marginMm: 8 }
        },
        {
            id: 'quality_card', name: 'Print Quality Card', previewDpi: 120,
            desc: 'ISO 15416/15415-style gradient array of symbols varying in contrast and module size for print-quality grading.',
            fields: { symbology: 'qrcode', cols: 3, rows: 3 }
        },
        {
            id: 'receipt', name: 'Receipt (OCR Test)', previewDpi: 200, featured: true,
            desc: 'Thermal-style shop receipt with line items, tax and totals, a Code 128 footer barcode and OCR-friendly text.',
            fields: {
                store: 'SYMBOLGEN MARKET', address: '123 SPECIMEN AVENUE\nTEST CITY',
                items: [
                    { name: 'Coffee Beans 500 g', qty: 1, price: 12.9 },
                    { name: 'Ceramic Mug', qty: 2, price: 4.5 },
                    { name: 'Filter Papers', qty: 1, price: 3.2 }
                ],
                taxRate: 0.08, payment: 30.0, barcodeText: 'RECEIPT-0001'
            }
        },
        {
            id: 'text_block', name: 'OCR Text Block', previewDpi: 200,
            desc: 'Wrapped OCR-friendly text block rendered with the built-in 5x7 bitmap font for OCR pipeline tests.',
            fields: { text: 'SYMBOLGEN TEST DOCUMENT OCR TEXT BLOCK 0123456789 THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG', widthMm: 100, sizeMm: 3, marginMm: 5 }
        },
        {
            id: 'stamp', name: 'Specimen Stamp', previewDpi: 300,
            desc: 'Circular official-style stamp with arc text, centre text and mandatory SPECIMEN / NOT VALID notices.',
            fields: { topText: 'SYMBOLGEN TEST AUTHORITY', bottomText: 'DOCUMENT CONTROL - SPECIMEN', centerText: 'SPECIMEN', centerSub: 'NOT VALID' }
        },
        {
            id: 'signature', name: 'Procedural Signature', previewDpi: 300,
            desc: 'Seeded procedural cursive signature for document security tests; the same seed always draws the same strokes.',
            fields: { seed: 'symbolgen-sample', widthMm: 70, heightMm: 24 }
        },
        {
            id: 'microtext', name: 'Microtext Band', previewDpi: 400, thumbDpi: 200,
            desc: 'Repeated fine-print microtext lines with controlled character height for print-resolution and OCR tests.',
            fields: { text: 'SPECIMEN ', widthMm: 80, lines: 4, charHeightMm: 0.35, lineGapMm: 1.0, marginMm: 4 }
        }
    ];

    // ---- 2 Art QR styles ---------------------------------------------------------------
    var ARTQR_ITEMS = [
        {
            id: 'brand', name: 'Art QR - Brand Gradient', featured: true,
            desc: 'Stylised QR code with rounded modules, rounded finder patterns, diagonal blue-violet gradient and a scannability report.',
            request: {
                text: 'https://yushulx.me/tools/symbolgen/', ecLevel: 'H', shape: 'rounded', finderStyle: 'rounded',
                gap: 0.12, moduleSize: 10, quietZone: 4, gradient: 'diagonal',
                fgColor: '#0f4c81', fgColor2: '#6d28d9', bgColor: '#ffffff', finderColor: '#0f4c81'
            }
        },
        {
            id: 'dots', name: 'Art QR - Dots', featured: false,
            desc: 'Art QR code using dot modules, circle finders and a diagonal teal-to-indigo gradient, validated by the same report.',
            request: {
                text: 'https://yushulx.me/tools/symbolgen/', ecLevel: 'H', shape: 'dots', finderStyle: 'circle',
                gap: 0.15, moduleSize: 10, quietZone: 4, gradient: 'diagonal',
                fgColor: '#0f766e', fgColor2: '#1d4ed8', bgColor: '#ffffff', finderColor: '#0f172a'
            }
        }
    ];

    // ---- Unified item list -------------------------------------------------------------
    var ITEMS = [];
    var BY_UID = {};

    function pushItems(type, list) {
        list.forEach(function (raw) {
            var item = Object.assign({}, raw, { type: type });
            item.uid = type === 'symbology' ? (raw.uid || raw.id) : type + '-' + raw.id;
            item.family = type === 'symbology' ? raw.family : type;
            ITEMS.push(item);
            BY_UID[item.uid] = item;
        });
    }

    pushItems('symbology', SYMBOLOGY_ITEMS);
    pushItems('payload', PAYLOAD_ITEMS);
    pushItems('template', TEMPLATE_ITEMS);
    pushItems('mark', MARK_ITEMS);
    pushItems('artqr', ARTQR_ITEMS);

    var app = document.getElementById('symbolgen-app');
    if (!app) return;

    var sg = null;
    var els = {};
    var thumbImgs = {};
    var state = { selectedId: null, type: 'all', family: 'all', query: '' };
    var previewUrl = null;
    var currentRequest = null;
    var currentPng = null;
    var currentSvg = null;
    var currentResult = null;
    var currentSvgRequest = null;

    function camel(name) {
        return name.replace(/-([a-z])/g, function (_, ch) { return ch.toUpperCase(); });
    }

    function cacheElements() {
        [
            'random', 'prev', 'next', 'counter', 'category', 'preview', 'error', 'geometry', 'output',
            'name', 'id', 'aim', 'desc', 'payload', 'payload-label', 'snippet', 'download-png',
            'download-svg', 'status', 'types', 'chips', 'search', 'search-clear', 'result', 'grid',
            'empty', 'reset', 'showcase'
        ].forEach(function (name) {
            els[camel(name)] = document.getElementById('sgx-' + name);
        });
    }

    function pad2(n) {
        return (n < 10 ? '0' : '') + n;
    }

    function repeat(text, n) {
        return new Array(n + 1).join(text);
    }

    function jsQuote(value) {
        return "'" + String(value)
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'")
            .replace(/\n/g, '\\n')
            .replace(/\r/g, '\\r')
            .replace(/\t/g, '\\t') + "'";
    }

    function isPlainObject(value) {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
    }

    /* Formats nested plain objects/arrays as readable JavaScript literals. */
    function formatJsValue(value, level) {
        if (value === null || value === undefined) return 'null';
        if (typeof value === 'string') return jsQuote(value);
        if (typeof value === 'number' || typeof value === 'boolean') return String(value);
        if (Array.isArray(value)) {
            if (!value.length) return '[]';
            var flat = value.map(function (entry) { return formatJsValue(entry, level + 1); });
            var single = '[' + flat.join(', ') + ']';
            if (single.indexOf('\n') === -1 && single.length <= 76) return single;
            var innerPad = repeat('  ', level + 1);
            return '[\n' + flat.map(function (entry) { return innerPad + entry; }).join(',\n') +
                '\n' + repeat('  ', level) + ']';
        }
        if (isPlainObject(value)) {
            var keys = Object.keys(value);
            if (!keys.length) return '{}';
            var pad = repeat('  ', level + 1);
            return '{\n' + keys.map(function (key) {
                var name = /^[A-Za-z_$][\w$]*$/.test(key) ? key : jsQuote(key);
                return pad + name + ': ' + formatJsValue(value[key], level + 1);
            }).join(',\n') + '\n' + repeat('  ', level) + '}';
        }
        return JSON.stringify(value);
    }

    function fmtMm(value) {
        var rounded = Math.round(Number(value) * 10) / 10;
        return String(rounded);
    }

    function requestForSymbology(item, variant) {
        var req = { symbology: item.id, text: item.text };
        var opts = item.options || {};
        Object.keys(opts).forEach(function (key) { req[key] = opts[key]; });
        if (variant === 'thumb') {
            req.scale = 2;
            req.includetext = false;
            req.paddingwidth = 4;
            req.paddingheight = 4;
        }
        return req;
    }

    var SNIPPET_ORDER = [
        'ecLevel', 'version', 'columns', 'format', 'mode', 'includeCheck',
        'scale', 'height', 'includetext', 'paddingwidth', 'paddingheight'
    ];

    function orderedForSnippet(req) {
        var out = { symbology: req.symbology, text: req.text };
        SNIPPET_ORDER.forEach(function (key) {
            if (Object.prototype.hasOwnProperty.call(req, key)) out[key] = req[key];
        });
        Object.keys(req).forEach(function (key) {
            if (!Object.prototype.hasOwnProperty.call(out, key)) out[key] = req[key];
        });
        return out;
    }

    function buildSymbologySnippet(req) {
        return [
            "import { SymbolGen } from 'symbolgen';",
            '',
            'const sg = await SymbolGen.init();',
            'const png = sg.toPng(' + formatJsValue(orderedForSnippet(req), 0) + ');'
        ].join('\n');
    }

    function buildPayloadSnippet(item) {
        return [
            "import { SymbolGen } from 'symbolgen';",
            '',
            'const sg = await SymbolGen.init();',
            "const payload = sg.buildPayload('" + item.id + "', " + formatJsValue(item.fields, 0) + ');',
            "const png = sg.toPng({ symbology: '" + item.carrier + "', text: payload });"
        ].join('\n');
    }

    function buildTemplateSnippet(item) {
        return [
            "import { SymbolGen } from 'symbolgen';",
            '',
            'const sg = await SymbolGen.init();',
            "const png = sg.renderTemplate('" + item.id + "', " + formatJsValue({ fields: item.fields }, 0) + ').png;'
        ].join('\n');
    }

    function buildMarkSnippet(item) {
        return [
            "import { SymbolGen } from 'symbolgen';",
            '',
            'const sg = await SymbolGen.init();',
            "const png = sg.renderMark('" + item.id + "', " + formatJsValue({ fields: item.fields }, 0) + ').png;'
        ].join('\n');
    }

    function buildArtQrSnippet(item) {
        return [
            "import { SymbolGen } from 'symbolgen';",
            '',
            'const sg = await SymbolGen.init();',
            'const art = sg.renderArtQr(' + formatJsValue(item.request, 0) + ');',
            'const png = art.png;'
        ].join('\n');
    }

    function payloadCarrierRequest(item, payload, variant) {
        var req = { symbology: item.carrier, text: payload };
        var opts = item.carrierOptions || {};
        Object.keys(opts).forEach(function (key) { req[key] = opts[key]; });
        if (variant === 'thumb') {
            req.scale = 2;
            req.includetext = false;
            req.paddingwidth = 4;
            req.paddingheight = 4;
        }
        return req;
    }

    // ---- per-type renderers ------------------------------------------------------------
    function renderSymbology(item) {
        var req = requestForSymbology(item, 'full');
        var structure = sg.structure(req);
        var matrix = sg.matrix(req);
        var png = sg.toPng(req);
        var geom = structure.geometry || {};
        var geometryText;
        if (geom.kind === 'hex_grid') {
            geometryText = (geom.cols || matrix.width) + ' \u00d7 ' + (geom.rows || matrix.height) + ' hex cells';
        } else if (geom.kind === 'linear' || geom.kind === 'linear_variable') {
            geometryText = matrix.width + ' modules wide';
        } else {
            geometryText = (geom.width || matrix.width) + ' \u00d7 ' + (geom.height || matrix.height) + ' modules';
        }
        var aim = structure.meta && structure.meta.symbologyIdentifier ? structure.meta.symbologyIdentifier : '';
        return {
            png: png,
            svgRequest: req,
            canSvg: true,
            blockLabel: 'Sample payload',
            blockText: item.text,
            snippet: buildSymbologySnippet(req),
            badgeText: aim ? 'AIM ' + aim : 'No AIM ID',
            badgeKind: '',
            categoryText: FAMILY_LABELS[item.family] || item.family,
            geometryText: geometryText,
            outputText: 'PNG ' + T.formatBytes(png.length),
            downloadName: 'symbolgen-' + item.uid
        };
    }

    function renderPayload(item) {
        var payload = sg.buildPayload(item.id, item.fields);
        var validation = sg.validatePayload(item.id, item.fields);
        var carrierReq = payloadCarrierRequest(item, payload, 'full');
        var matrix = sg.matrix(carrierReq);
        var png = sg.toPng(carrierReq);
        var issues = validation && validation.issues ? validation.issues.length : 0;
        var valid = validation && validation.ok === true;
        var carrierInfo = item.carrier;
        if (matrix && matrix.height > 1) carrierInfo += ' ' + matrix.width + ' \u00d7 ' + matrix.height;
        return {
            png: png,
            svgRequest: carrierReq,
            canSvg: true,
            blockLabel: 'Canonical payload',
            blockText: payload,
            snippet: buildPayloadSnippet(item),
            badgeText: valid ? 'Payload valid' : 'Check: ' + issues + ' issue' + (issues === 1 ? '' : 's'),
            badgeKind: valid ? 'ok' : 'err',
            categoryText: 'Structured Payload',
            geometryText: payload.length + ' chars \u00b7 ' + carrierInfo,
            outputText: 'PNG ' + T.formatBytes(png.length),
            downloadName: 'symbolgen-payload-' + item.id
        };
    }

    function renderTemplateItem(item) {
        var request = { fields: item.fields };
        if (item.previewDpi) request.dpi = item.previewDpi;
        var res = sg.renderTemplate(item.id, request);
        return {
            png: res.png,
            svgRequest: null,
            canSvg: false,
            blockLabel: 'Request fields',
            blockText: formatJsValue({ fields: item.fields }, 0),
            snippet: buildTemplateSnippet(item),
            badgeText: res.dpi + ' DPI preview',
            badgeKind: '',
            categoryText: 'Document Template',
            geometryText: fmtMm(res.widthMm) + ' \u00d7 ' + fmtMm(res.heightMm) + ' mm \u00b7 ' +
                res.width + ' \u00d7 ' + res.height + ' px',
            outputText: 'PNG ' + T.formatBytes(res.png.length),
            downloadName: 'symbolgen-' + item.id
        };
    }

    function renderMarkItem(item) {
        var request = { fields: item.fields };
        if (item.previewDpi) request.dpi = item.previewDpi;
        var res = sg.renderMark(item.id, request);
        return {
            png: res.png,
            svgRequest: null,
            canSvg: false,
            blockLabel: 'Request fields',
            blockText: formatJsValue({ fields: item.fields }, 0),
            snippet: buildMarkSnippet(item),
            badgeText: res.dpi + ' DPI preview',
            badgeKind: '',
            categoryText: 'Mark & Test Image',
            geometryText: fmtMm(res.widthMm) + ' \u00d7 ' + fmtMm(res.heightMm) + ' mm \u00b7 ' +
                res.width + ' \u00d7 ' + res.height + ' px',
            outputText: 'PNG ' + T.formatBytes(res.png.length),
            downloadName: 'symbolgen-mark-' + item.id
        };
    }

    function renderArtQrItem(item) {
        var res = sg.renderArtQr(item.request);
        var report = res.report || {};
        var scannable = report.scannable === true;
        var contrast = report.contrastRatio != null ? Number(report.contrastRatio).toFixed(2) + ':1' : '';
        var geometry = res.modules + ' \u00d7 ' + res.modules + ' modules \u00b7 EC ' + res.ecLevel;
        if (contrast) geometry += ' \u00b7 contrast ' + contrast;
        return {
            png: res.png,
            svgRequest: null,
            canSvg: false,
            blockLabel: 'Request',
            blockText: formatJsValue(item.request, 0),
            snippet: buildArtQrSnippet(item),
            badgeText: scannable ? 'Scannable' : 'Needs review',
            badgeKind: scannable ? 'ok' : 'warn',
            categoryText: 'Art QR',
            geometryText: geometry,
            outputText: 'PNG ' + T.formatBytes(res.png.length),
            downloadName: 'symbolgen-artqr-' + item.id
        };
    }

    function renderItem(item) {
        if (item.type === 'symbology') return renderSymbology(item);
        if (item.type === 'payload') return renderPayload(item);
        if (item.type === 'template') return renderTemplateItem(item);
        if (item.type === 'mark') return renderMarkItem(item);
        return renderArtQrItem(item);
    }

    function setStatus(message, kind) {
        if (els.status) T.setStatus(els.status, message, kind);
    }

    function showError(message) {
        if (!els.error) return;
        els.error.textContent = message;
        els.error.hidden = false;
        els.preview.hidden = true;
        els.preview.removeAttribute('src');
        currentPng = null;
        currentRequest = null;
        currentSvg = null;
        currentSvgRequest = null;
        currentResult = null;
    }

    function renderSpotlight(item) {
        setStatus('');
        var result;
        try {
            result = renderItem(item);
        } catch (e) {
            showError('Could not render ' + item.name + ': ' + (e && e.message ? e.message : String(e)));
            return;
        }

        currentResult = result;
        currentPng = result.png;
        currentSvg = null;
        currentSvgRequest = result.svgRequest;
        currentRequest = result.svgRequest || result;

        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(T.toBlob(result.png, 'image/png'));
        els.error.hidden = true;
        els.preview.hidden = false;
        els.preview.classList.add('is-refreshing');
        els.preview.onload = function () { els.preview.classList.remove('is-refreshing'); };
        els.preview.onerror = function () { els.preview.classList.remove('is-refreshing'); };
        els.preview.src = previewUrl;
        els.preview.alt = item.name + ' (' + item.id + ') generated sample';

        var index = ITEMS.indexOf(item);
        els.counter.textContent = pad2(index + 1) + ' / ' + ITEMS.length;
        els.name.textContent = item.name;
        els.id.textContent = item.id;
        els.desc.textContent = item.desc;
        els.category.textContent = result.categoryText;
        els.aim.textContent = result.badgeText;
        els.aim.className = 'sgx-aim' + (result.badgeKind ? ' is-' + result.badgeKind : '');
        els.geometry.textContent = result.geometryText;
        els.output.textContent = result.outputText;
        els.payloadLabel.textContent = result.blockLabel;
        els.payload.textContent = result.blockText;
        els.snippet.textContent = result.snippet;
        els.downloadSvg.hidden = !result.canSvg;
    }

    // ---- gallery, tabs and filtering ---------------------------------------------------
    function typeCounts() {
        var counts = { all: ITEMS.length };
        TYPE_ORDER.forEach(function (type) { counts[type] = 0; });
        ITEMS.forEach(function (item) { counts[item.type]++; });
        return counts;
    }

    function buildTypes() {
        var counts = typeCounts();
        var html = '<button type="button" class="sgx-type is-active" data-type="all" aria-pressed="true">All <span>' +
            counts.all + '</span></button>';
        TYPE_ORDER.forEach(function (type) {
            html += '<button type="button" class="sgx-type" data-type="' + type + '" aria-pressed="false">' +
                T.escapeHtml(TYPE_META[type].tab) + ' <span>' + counts[type] + '</span></button>';
        });
        els.types.innerHTML = html;
    }

    function buildChips() {
        var counts = { all: SYMBOLOGY_ITEMS.length };
        SYM_FAMILIES.forEach(function (family) {
            counts[family.key] = SYMBOLOGY_ITEMS.filter(function (item) { return item.family === family.key; }).length;
        });
        var html = '<button type="button" class="sgx-chip is-active" data-family="all" aria-pressed="true">All <span>' +
            counts.all + '</span></button>';
        SYM_FAMILIES.forEach(function (family) {
            html += '<button type="button" class="sgx-chip" data-family="' + family.key + '" aria-pressed="false">' +
                T.escapeHtml(family.label) + ' <span>' + counts[family.key] + '</span></button>';
        });
        els.chips.innerHTML = html;
    }

    function buildGallery() {
        ITEMS.forEach(function (item) {
            var card = document.createElement('button');
            card.type = 'button';
            card.className = 'sgx-card';
            card.setAttribute('data-id', item.uid);
            card.setAttribute('data-type', item.type);
            card.setAttribute('aria-pressed', 'false');
            card.title = item.name + ' (' + item.id + ')';

            var thumb = document.createElement('span');
            thumb.className = 'sgx-card-thumb';
            var img = document.createElement('img');
            img.alt = '';
            img.decoding = 'async';
            thumb.appendChild(img);
            if (item.type !== 'symbology') {
                var tag = document.createElement('span');
                tag.className = 'sgx-card-tag';
                tag.textContent = TYPE_META[item.type].short;
                thumb.appendChild(tag);
            }
            thumbImgs[item.uid] = img;

            var text = document.createElement('span');
            text.className = 'sgx-card-text';
            var name = document.createElement('span');
            name.className = 'sgx-card-name';
            name.textContent = item.name;
            var code = document.createElement('span');
            code.className = 'sgx-card-id';
            code.textContent = item.id;
            text.appendChild(name);
            text.appendChild(code);

            card.appendChild(thumb);
            card.appendChild(text);
            els.grid.appendChild(card);
        });
    }

    function renderThumb(item) {
        var img = thumbImgs[item.uid];
        if (!img) return;
        var png;
        try {
            if (item.type === 'symbology') {
                png = sg.toPng(requestForSymbology(item, 'thumb'));
            } else if (item.type === 'payload') {
                png = sg.toPng(payloadCarrierRequest(item, sg.buildPayload(item.id, item.fields), 'thumb'));
            } else if (item.type === 'template') {
                png = sg.renderTemplate(item.id, { fields: item.fields, dpi: item.thumbDpi || 90 }).png;
            } else if (item.type === 'mark') {
                png = sg.renderMark(item.id, { fields: item.fields, dpi: item.thumbDpi || 90 }).png;
            } else {
                png = sg.renderArtQr(item.request).png;
            }
            img.src = URL.createObjectURL(T.toBlob(png, 'image/png'));
            img.alt = item.name + ' sample';
        } catch (e) {
            img.hidden = true;
            if (img.parentNode) img.parentNode.classList.add('is-error');
        }
    }

    function renderThumbs() {
        var queue = ITEMS.slice();
        function chunk() {
            var limit = 8;
            while (limit-- > 0 && queue.length) renderThumb(queue.shift());
            if (queue.length) window.setTimeout(chunk, 0);
        }
        window.setTimeout(chunk, 0);
    }

    function matches(item) {
        if (state.type !== 'all' && item.type !== state.type) return false;
        if (state.type === 'symbology' && state.family !== 'all' && item.family !== state.family) return false;
        if (!state.query) return true;
        var familyLabel = item.type === 'symbology' ? (FAMILY_LABELS[item.family] || '') : TYPE_META[item.type].pill;
        var haystack = (item.name + ' ' + item.id + ' ' + item.desc + ' ' + familyLabel).toLowerCase();
        return haystack.indexOf(state.query) !== -1;
    }

    function visibleItems() {
        return ITEMS.filter(matches);
    }

    function applyFilter() {
        var visible = visibleItems();
        var visibleIds = {};
        visible.forEach(function (item) { visibleIds[item.uid] = true; });
        Array.prototype.forEach.call(els.grid.children, function (card) {
            card.hidden = !visibleIds[card.getAttribute('data-id')];
        });
        els.chips.hidden = state.type !== 'symbology';
        els.empty.hidden = visible.length !== 0;

        if (state.type === 'all' && !state.query) {
            els.result.textContent = ITEMS.length + ' samples';
        } else if (!state.query && state.family === 'all') {
            els.result.textContent = visible.length + ' ' + TYPE_META[state.type].unit;
        } else {
            var scope = state.type === 'all' ? ITEMS.length : ITEMS.filter(function (item) {
                return item.type === state.type;
            }).length;
            els.result.textContent = 'Showing ' + visible.length + ' of ' + scope + ' samples';
        }
        els.searchClear.hidden = !state.query;
    }

    function currentPool() {
        var visible = visibleItems();
        return visible.length ? visible : ITEMS.slice();
    }

    function select(uid, options) {
        options = options || {};
        var item = BY_UID[uid];
        if (!item || !sg) return;
        state.selectedId = uid;
        renderSpotlight(item);
        markActiveCard();
        if (options.hash !== false) {
            try { history.replaceState(null, '', '#' + uid); } catch (e) { /* ignore */ }
        }
        if (options.scroll && els.showcase) {
            var top = els.showcase.getBoundingClientRect().top + window.pageYOffset - 12;
            if (window.pageYOffset > top + 80) {
                window.scrollTo({ top: top, behavior: 'smooth' });
            }
        }
    }

    function markActiveCard() {
        Array.prototype.forEach.call(els.grid.children, function (card) {
            var active = card.getAttribute('data-id') === state.selectedId;
            card.classList.toggle('is-active', active);
            card.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }

    function setActiveTypeButton(type) {
        Array.prototype.forEach.call(els.types.querySelectorAll('.sgx-type'), function (btn) {
            var active = btn.getAttribute('data-type') === type;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }

    function setActiveFamilyChip(family) {
        Array.prototype.forEach.call(els.chips.querySelectorAll('.sgx-chip'), function (chip) {
            var active = chip.getAttribute('data-family') === family;
            chip.classList.toggle('is-active', active);
            chip.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }

    function selectFeaturedInPool(pool) {
        if (!pool.length) return;
        var currentVisible = pool.some(function (item) { return item.uid === state.selectedId; });
        if (currentVisible) return;
        var featured = pool.filter(function (item) { return item.featured; })[0] || pool[0];
        select(featured.uid, { scroll: false });
    }

    function setType(type) {
        state.type = type;
        state.family = 'all';
        setActiveTypeButton(type);
        setActiveFamilyChip('all');
        applyFilter();
        selectFeaturedInPool(visibleItems());
    }

    function setFamily(family) {
        state.family = family;
        setActiveFamilyChip(family);
        applyFilter();
        selectFeaturedInPool(visibleItems());
    }

    function pickRandom() {
        if (!sg) return;
        var pool = currentPool();
        var candidates = pool.length > 1
            ? pool.filter(function (item) { return item.uid !== state.selectedId; })
            : pool;
        var next = candidates[Math.floor(Math.random() * candidates.length)];
        if (!next) return;
        select(next.uid, { scroll: true });
        if (els.random) {
            els.random.classList.remove('is-spinning');
            void els.random.offsetWidth;
            els.random.classList.add('is-spinning');
            window.setTimeout(function () { els.random.classList.remove('is-spinning'); }, 380);
        }
    }

    function step(delta) {
        if (!sg) return;
        var pool = currentPool();
        if (!pool.length) return;
        var at = -1;
        for (var i = 0; i < pool.length; i++) {
            if (pool[i].uid === state.selectedId) { at = i; break; }
        }
        var next = at === -1 ? pool[0] : pool[(at + delta + pool.length) % pool.length];
        if (next) select(next.uid, { scroll: false });
    }

    function currentItem() {
        return state.selectedId ? BY_UID[state.selectedId] : null;
    }

    function downloadPng() {
        var item = currentItem();
        if (!item || !currentResult) return;
        try {
            var png = currentPng;
            var note = '';
            if (item.type === 'template') {
                var tpl = sg.renderTemplate(item.id, { fields: item.fields });
                png = tpl.png;
                note = ' (' + tpl.width + ' \u00d7 ' + tpl.height + ' px, ' + tpl.dpi + ' DPI)';
            } else if (item.type === 'mark') {
                var mark = sg.renderMark(item.id, { fields: item.fields });
                png = mark.png;
                note = ' (' + mark.width + ' \u00d7 ' + mark.height + ' px, ' + mark.dpi + ' DPI)';
            }
            if (!png) return;
            T.downloadBytes(currentResult.downloadName + '.png', png, 'image/png');
            setStatus('Downloaded PNG' + note + '.', 'ok');
        } catch (e) {
            setStatus('PNG export failed: ' + (e && e.message ? e.message : String(e)), 'error');
        }
    }

    function downloadSvg() {
        var item = currentItem();
        if (!item || !currentResult || !currentResult.canSvg || !currentSvgRequest) return;
        try {
            if (!currentSvg) currentSvg = sg.toSvg(currentSvgRequest);
            T.downloadText(currentResult.downloadName + '.svg', currentSvg, 'image/svg+xml;charset=utf-8');
            setStatus('Downloaded SVG.', 'ok');
        } catch (e) {
            setStatus('SVG export failed: ' + (e && e.message ? e.message : String(e)), 'error');
        }
    }

    function resetFilters() {
        state.type = 'all';
        state.family = 'all';
        state.query = '';
        els.search.value = '';
        setActiveTypeButton('all');
        setActiveFamilyChip('all');
        applyFilter();
    }

    function idFromHash() {
        var raw = (window.location.hash || '').replace(/^#/, '');
        try { raw = decodeURIComponent(raw); } catch (e) { /* ignore */ }
        return BY_UID[raw] ? raw : null;
    }

    function bind() {
        els.random.addEventListener('click', pickRandom);
        els.prev.addEventListener('click', function () { step(-1); });
        els.next.addEventListener('click', function () { step(1); });
        els.downloadPng.addEventListener('click', downloadPng);
        els.downloadSvg.addEventListener('click', downloadSvg);

        els.types.addEventListener('click', function (event) {
            var btn = event.target.closest('.sgx-type');
            if (!btn) return;
            setType(btn.getAttribute('data-type'));
        });

        els.grid.addEventListener('click', function (event) {
            var card = event.target.closest('.sgx-card');
            if (!card) return;
            select(card.getAttribute('data-id'), { scroll: true });
        });

        els.chips.addEventListener('click', function (event) {
            var chip = event.target.closest('.sgx-chip');
            if (!chip) return;
            setFamily(chip.getAttribute('data-family'));
        });

        els.search.addEventListener('input', function () {
            state.query = els.search.value.trim().toLowerCase();
            applyFilter();
        });
        els.search.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                els.search.value = '';
                state.query = '';
                applyFilter();
            }
        });
        els.searchClear.addEventListener('click', function () {
            els.search.value = '';
            state.query = '';
            applyFilter();
            els.search.focus();
        });
        els.reset.addEventListener('click', resetFilters);

        document.addEventListener('keydown', function (event) {
            if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
            var target = event.target;
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' ||
                target.tagName === 'SELECT' || target.isContentEditable)) return;
            if (event.key === 'r' || event.key === 'R') {
                event.preventDefault();
                pickRandom();
            }
        });

        window.addEventListener('hashchange', function () {
            var id = idFromHash();
            if (id && id !== state.selectedId) select(id, { hash: false });
        });
    }

    function init() {
        cacheElements();
        if (!els.grid || !els.random) return;
        buildTypes();
        buildChips();
        buildGallery();
        bind();
        try {
            sg = T.requireSymbolGen();
        } catch (e) {
            showError(e && e.message ? e.message : String(e));
            return;
        }
        T.attachCopyButtons(app);
        var initialId = idFromHash() || 'template-mrz_passport_page';
        if (!BY_UID[initialId]) initialId = ITEMS[0].uid;
        select(initialId, { hash: false });
        applyFilter();
        renderThumbs();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
