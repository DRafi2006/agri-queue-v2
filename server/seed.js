const db = require('./db');
const bcrypt = require('bcryptjs');
const { indiaDay } = require('./utils/indiaDate');
const { isProduction, isDemoMobile } = require('./utils/security');

// Made-up farmers and visits are for development. On a live server they would show up as a real queue.
const sampleData = process.env.SAMPLE_DATA ? process.env.SAMPLE_DATA === 'true' : !isProduction;

async function seed(options = {}) {
  const { reset = true, skipConnect = false, runFn = db.prepareRun } = options;
  console.log('🌾 Seeding AgriQueue database...\n');

  if (!skipConnect) {
    await db.getDb();
  }

  const prepareRun = runFn;

  if (reset) {
    // Clear existing data
    await prepareRun('SET FOREIGN_KEY_CHECKS = 0;');
    const tables = ['audit_logs', 'notifications', 'tokens', 'bookings', 'market_prices', 'schemes', 'procurement_centers', 'farmers'];
    for (const t of tables) { try { await prepareRun(`TRUNCATE TABLE ${t}`); } catch(e) {} }
    await prepareRun('SET FOREIGN_KEY_CHECKS = 1;');
  }

  const today = indiaDay();
  const tomorrow = indiaDay(1);

  // ─── Farmers ───
  const farmers = [
    ['Rajesh Kumar', '9876543210', bcrypt.hashSync('123456789012', 8), 'FRM001', 'Narsapur', 'Medak', 'Telangana', 2.5, '["Rice","Cotton"]', 'hi'],
    ['Lakshmi Devi', '9876543211', bcrypt.hashSync('234567890123', 8), 'FRM002', 'Warangal', 'Warangal', 'Telangana', 1.2, '["Maize","Turmeric"]', 'te'],
    ['Venkat Reddy', '9876543212', bcrypt.hashSync('345678901234', 8), 'FRM003', 'Karimnagar', 'Karimnagar', 'Telangana', 3.0, '["Rice","Sugarcane"]', 'te'],
    ['Anita Sharma', '9876543213', bcrypt.hashSync('456789012345', 8), 'FRM004', 'Nizamabad', 'Nizamabad', 'Telangana', 0.8, '["Soybean","Wheat"]', 'hi'],
    ['Mohammed Ismail', '9876543214', bcrypt.hashSync('567890123456', 8), 'FRM005', 'Adilabad', 'Adilabad', 'Telangana', 1.5, '["Cotton","Jowar"]', 'en'],
    ['Sita Ram', '9876543215', bcrypt.hashSync('678901234567', 8), 'FRM006', 'Khammam', 'Khammam', 'Telangana', 4.0, '["Rice","Chilli"]', 'te'],
    ['Priya Patel', '9876543216', bcrypt.hashSync('789012345678', 8), 'FRM007', 'Suryapet', 'Suryapet', 'Telangana', 0.5, '["Groundnut","Maize"]', 'en'],
    ['Ramu Naik', '9876543217', bcrypt.hashSync('890123456789', 8), 'FRM008', 'Nalgonda', 'Nalgonda', 'Telangana', 2.0, '["Rice","Cotton"]', 'te'],
    ['Devendra Singh', '9876543218', bcrypt.hashSync('901234567890', 8), 'FRM009', 'Mancherial', 'Mancherial', 'Telangana', 1.8, '["Wheat","Jowar"]', 'hi'],
    ['Padma Bai', '9876543219', bcrypt.hashSync('012345678901', 8), 'FRM010', 'Siddipet', 'Siddipet', 'Telangana', 0.6, '["Turmeric","Chilli"]', 'te'],
  ];
  const people = farmers.filter((f) => sampleData || isDemoMobile(f[1]));
  for (const f of people) {
    await prepareRun('INSERT INTO farmers (name, mobile, aadhaar_hash, farmer_id, village, district, state, land_size, crop_types, preferred_language) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', f);
  }
  console.log(`✅ Inserted ${people.length} farmers`);

  // ─── Procurement Centers ───
  const centers = [
    ['Guntur Mandi Center', 'Main Market Yard, Guntur', 'Guntur', 'Andhra Pradesh', 16.2997, 80.4573, 34, '08:00-16:00', '["Turmeric","Groundnut","Wheat","Maize"]', 6, 8],
    ['Kurnool Mandi Center', 'Main Market Yard, Kurnool', 'Kurnool', 'Andhra Pradesh', 15.8289, 78.036, 49, '08:00-16:00', '["Turmeric","Wheat","Sugarcane","Cotton","Groundnut"]', 6, 8],
    ['Anantapur Mandi Center', 'Main Market Yard, Anantapur', 'Anantapur', 'Andhra Pradesh', 14.6778, 77.6081, 27, '08:00-16:00', '["Sugarcane","Maize","Cotton","Mustard","Groundnut"]', 4, 7],
    ['Kadapa Mandi Center', 'Main Market Yard, Kadapa', 'Kadapa', 'Andhra Pradesh', 14.48, 78.8235, 48, '08:00-16:00', '["Cotton","Turmeric","Jowar","Soybean","Rice"]', 5, 9],
    ['Nandyal Mandi Center', 'Main Market Yard, Nandyal', 'Nandyal', 'Andhra Pradesh', 15.478, 78.4836, 20, '08:00-16:00', '["Rice","Cotton","Wheat","Jowar","Soybean"]', 5, 6],
    ['Ongole Mandi Center', 'Main Market Yard, Ongole', 'Ongole', 'Andhra Pradesh', 15.5036, 80.0445, 38, '08:00-16:00', '["Wheat","Rice","Turmeric"]', 6, 9],
    ['Tirupati Mandi Center', 'Main Market Yard, Tirupati', 'Tirupati', 'Andhra Pradesh', 13.6355, 79.4199, 24, '08:00-16:00', '["Sugarcane","Cotton","Jowar","Soybean"]', 4, 9],
    ['Eluru Mandi Center', 'Main Market Yard, Eluru', 'Eluru', 'Andhra Pradesh', 16.7131, 81.1044, 49, '08:00-16:00', '["Sugarcane","Rice","Wheat"]', 4, 6],
    ['Kakinada Mandi Center', 'Main Market Yard, Kakinada', 'Kakinada', 'Andhra Pradesh', 16.9604, 82.2381, 48, '08:00-16:00', '["Rice","Wheat","Groundnut"]', 2, 8],
    ['Rajahmundry Mandi Center', 'Main Market Yard, Rajahmundry', 'Rajahmundry', 'Andhra Pradesh', 17.0052, 81.7778, 28, '08:00-16:00', '["Rice","Groundnut","Jowar","Soybean"]', 3, 9],
    ['Adilabad Mandi Center', 'Main Market Yard, Adilabad', 'Adilabad', 'Telangana', 19.672, 78.5359, 35, '08:00-16:00', '["Rice","Soybean","Turmeric"]', 3, 8],
    ['Nizamabad Mandi Center', 'Main Market Yard, Nizamabad', 'Nizamabad', 'Telangana', 18.6715, 78.0988, 47, '08:00-16:00', '["Rice","Sugarcane","Soybean","Mustard","Wheat"]', 3, 6],
    ['Karimnagar Mandi Center', 'Main Market Yard, Karimnagar', 'Karimnagar', 'Telangana', 18.4392, 79.1286, 23, '08:00-16:00', '["Soybean","Cotton","Mustard","Sugarcane"]', 5, 7],
    ['Warangal Mandi Center', 'Main Market Yard, Warangal', 'Warangal', 'Telangana', 18, 79.5833, 28, '08:00-16:00', '["Cotton","Jowar","Rice","Mustard","Sugarcane"]', 2, 7],
    ['Khammam Mandi Center', 'Main Market Yard, Khammam', 'Khammam', 'Telangana', 17.2477, 80.1437, 26, '08:00-16:00', '["Turmeric","Rice","Wheat"]', 3, 8],
    ['Mahabubnagar Mandi Center', 'Main Market Yard, Mahabubnagar', 'Mahabubnagar', 'Telangana', 16.7439, 77.986, 38, '08:00-16:00', '["Turmeric","Rice","Wheat","Sugarcane"]', 4, 9],
    ['Siddipet Mandi Center', 'Main Market Yard, Siddipet', 'Siddipet', 'Telangana', 18.1048, 78.8486, 23, '08:00-16:00', '["Sugarcane","Groundnut","Rice","Mustard","Cotton"]', 5, 6],
    ['Suryapet Mandi Center', 'Main Market Yard, Suryapet', 'Suryapet', 'Telangana', 17.1405, 79.6205, 29, '08:00-16:00', '["Mustard","Maize","Sugarcane","Wheat","Soybean"]', 2, 8],
    ['Jagtial Mandi Center', 'Main Market Yard, Jagtial', 'Jagtial', 'Telangana', 18.7947, 78.9166, 22, '08:00-16:00', '["Turmeric","Mustard","Wheat","Groundnut"]', 3, 5],
    ['Nalgonda Mandi Center', 'Main Market Yard, Nalgonda', 'Nalgonda', 'Telangana', 17.0544, 79.2671, 46, '08:00-16:00', '["Mustard","Soybean","Sugarcane","Jowar","Groundnut"]', 2, 7],
    ['Lasalgaon Mandi Center', 'Main Market Yard, Lasalgaon', 'Lasalgaon', 'Maharashtra', 20.1427, 74.2395, 20, '08:00-16:00', '["Maize","Turmeric","Wheat"]', 6, 6],
    ['Pune Mandi Center', 'Main Market Yard, Pune', 'Pune', 'Maharashtra', 18.5196, 73.8554, 37, '08:00-16:00', '["Groundnut","Soybean","Turmeric","Sugarcane"]', 3, 5],
    ['Nashik Mandi Center', 'Main Market Yard, Nashik', 'Nashik', 'Maharashtra', 19.9973, 73.791, 43, '08:00-16:00', '["Rice","Turmeric","Wheat","Sugarcane"]', 3, 9],
    ['Nagpur Mandi Center', 'Main Market Yard, Nagpur', 'Nagpur', 'Maharashtra', 21.1463, 79.0849, 20, '08:00-16:00', '["Jowar","Sugarcane","Groundnut","Mustard"]', 2, 6],
    ['Amravati Mandi Center', 'Main Market Yard, Amravati', 'Amravati', 'Maharashtra', 20.9333, 77.75, 43, '08:00-16:00', '["Rice","Turmeric","Wheat","Maize","Cotton"]', 4, 8],
    ['Akola Mandi Center', 'Main Market Yard, Akola', 'Akola', 'Maharashtra', 20.7096, 76.9981, 48, '08:00-16:00', '["Groundnut","Rice","Soybean","Turmeric"]', 5, 7],
    ['Jalgaon Mandi Center', 'Main Market Yard, Jalgaon', 'Jalgaon', 'Maharashtra', 21.0029, 75.566, 21, '08:00-16:00', '["Groundnut","Rice","Cotton","Turmeric","Wheat"]', 5, 8],
    ['Solapur Mandi Center', 'Main Market Yard, Solapur', 'Solapur', 'Maharashtra', 17.6715, 75.9104, 25, '08:00-16:00', '["Wheat","Maize","Groundnut","Sugarcane","Jowar"]', 3, 8],
    ['Ahmednagar Mandi Center', 'Main Market Yard, Ahmednagar', 'Ahmednagar', 'Maharashtra', 19.0946, 74.7384, 23, '08:00-16:00', '["Turmeric","Maize","Mustard","Sugarcane","Wheat"]', 6, 9],
    ['Latur Mandi Center', 'Main Market Yard, Latur', 'Latur', 'Maharashtra', 18.3972, 76.5678, 47, '08:00-16:00', '["Maize","Wheat","Cotton","Groundnut"]', 2, 9],
    ['Hubballi Mandi Center', 'Main Market Yard, Hubballi', 'Hubballi', 'Karnataka', 15.3478, 75.1338, 49, '08:00-16:00', '["Sugarcane","Mustard","Rice","Wheat"]', 6, 8],
    ['Mysuru Mandi Center', 'Main Market Yard, Mysuru', 'Mysuru', 'Karnataka', 12.2979, 76.6393, 36, '08:00-16:00', '["Mustard","Maize","Soybean"]', 4, 7],
    ['Belagavi Mandi Center', 'Main Market Yard, Belagavi', 'Belagavi', 'Karnataka', 15.8521, 74.5045, 26, '08:00-16:00', '["Rice","Soybean","Cotton"]', 5, 6],
    ['Ballari Mandi Center', 'Main Market Yard, Ballari', 'Ballari', 'Karnataka', 15.142, 76.924, 49, '08:00-16:00', '["Rice","Wheat","Maize","Soybean"]', 5, 9],
    ['Davanagere Mandi Center', 'Main Market Yard, Davanagere', 'Davanagere', 'Karnataka', 14.4669, 75.9269, 22, '08:00-16:00', '["Mustard","Sugarcane","Rice","Wheat","Jowar"]', 4, 5],
    ['Shivamogga Mandi Center', 'Main Market Yard, Shivamogga', 'Shivamogga', 'Karnataka', 13.9316, 75.5679, 28, '08:00-16:00', '["Maize","Cotton","Jowar"]', 5, 9],
    ['Tumakuru Mandi Center', 'Main Market Yard, Tumakuru', 'Tumakuru', 'Karnataka', 13.3414, 77.1022, 39, '08:00-16:00', '["Rice","Mustard","Soybean","Jowar"]', 5, 6],
    ['Raichur Mandi Center', 'Main Market Yard, Raichur', 'Raichur', 'Karnataka', 16.2055, 77.3557, 20, '08:00-16:00', '["Jowar","Soybean","Cotton","Maize"]', 2, 7],
    ['Vijayapura Mandi Center', 'Main Market Yard, Vijayapura', 'Vijayapura', 'Karnataka', 16.8244, 75.7154, 39, '08:00-16:00', '["Maize","Jowar","Mustard"]', 3, 6],
    ['Kalaburagi Mandi Center', 'Main Market Yard, Kalaburagi', 'Kalaburagi', 'Karnataka', 17.3358, 76.8376, 40, '08:00-16:00', '["Cotton","Maize","Wheat"]', 5, 6],
    ['Indore Mandi Center', 'Main Market Yard, Indore', 'Indore', 'Madhya Pradesh', 22.7179, 75.8333, 44, '08:00-16:00', '["Rice","Wheat","Sugarcane","Groundnut","Soybean"]', 6, 9],
    ['Ujjain Mandi Center', 'Main Market Yard, Ujjain', 'Ujjain', 'Madhya Pradesh', 23.1824, 75.7764, 20, '08:00-16:00', '["Jowar","Rice","Wheat"]', 4, 7],
    ['Mandsaur Mandi Center', 'Main Market Yard, Mandsaur', 'Mandsaur', 'Madhya Pradesh', 24.0718, 75.0699, 23, '08:00-16:00', '["Groundnut","Sugarcane","Turmeric","Rice","Jowar"]', 5, 9],
    ['Neemuch Mandi Center', 'Main Market Yard, Neemuch', 'Neemuch', 'Madhya Pradesh', 24.4764, 74.8624, 30, '08:00-16:00', '["Cotton","Turmeric","Rice","Sugarcane","Jowar"]', 5, 5],
    ['Dewas Mandi Center', 'Main Market Yard, Dewas', 'Dewas', 'Madhya Pradesh', 22.9658, 76.0553, 37, '08:00-16:00', '["Cotton","Soybean","Rice"]', 2, 8],
    ['Ratlam Mandi Center', 'Main Market Yard, Ratlam', 'Ratlam', 'Madhya Pradesh', 23.3303, 75.0403, 39, '08:00-16:00', '["Rice","Wheat","Mustard","Maize","Jowar"]', 2, 5],
    ['Sehore Mandi Center', 'Main Market Yard, Sehore', 'Sehore', 'Madhya Pradesh', 23.2, 77.0833, 46, '08:00-16:00', '["Cotton","Maize","Jowar","Sugarcane","Mustard"]', 4, 6],
    ['Bhopal Mandi Center', 'Main Market Yard, Bhopal', 'Bhopal', 'Madhya Pradesh', 23.2547, 77.4029, 35, '08:00-16:00', '["Groundnut","Soybean","Mustard"]', 2, 8],
    ['Hoshangabad Mandi Center', 'Main Market Yard, Hoshangabad', 'Hoshangabad', 'Madhya Pradesh', 22.7475, 77.7274, 31, '08:00-16:00', '["Cotton","Wheat","Soybean","Rice"]', 5, 9],
    ['Vidisha Mandi Center', 'Main Market Yard, Vidisha', 'Vidisha', 'Madhya Pradesh', 23.526, 77.8109, 21, '08:00-16:00', '["Groundnut","Cotton","Jowar","Sugarcane","Mustard"]', 5, 8],
    ['Agra Mandi Center', 'Main Market Yard, Agra', 'Agra', 'Uttar Pradesh', 27.1833, 78.0167, 43, '08:00-16:00', '["Jowar","Rice","Sugarcane"]', 2, 8],
    ['Lucknow Mandi Center', 'Main Market Yard, Lucknow', 'Lucknow', 'Uttar Pradesh', 26.8393, 80.9231, 31, '08:00-16:00', '["Sugarcane","Cotton","Groundnut","Turmeric"]', 4, 5],
    ['Kanpur Mandi Center', 'Main Market Yard, Kanpur', 'Kanpur', 'Uttar Pradesh', 26.4652, 80.3498, 27, '08:00-16:00', '["Jowar","Sugarcane","Rice"]', 6, 8],
    ['Bareilly Mandi Center', 'Main Market Yard, Bareilly', 'Bareilly', 'Uttar Pradesh', 28.3668, 79.4317, 25, '08:00-16:00', '["Sugarcane","Rice","Turmeric","Mustard"]', 2, 7],
    ['Gorakhpur Mandi Center', 'Main Market Yard, Gorakhpur', 'Gorakhpur', 'Uttar Pradesh', 26.7663, 83.3689, 30, '08:00-16:00', '["Maize","Rice","Wheat","Groundnut"]', 3, 9],
    ['Varanasi Mandi Center', 'Main Market Yard, Varanasi', 'Varanasi', 'Uttar Pradesh', 25.3167, 83.0104, 22, '08:00-16:00', '["Groundnut","Mustard","Soybean"]', 2, 9],
    ['Prayagraj Mandi Center', 'Main Market Yard, Prayagraj', 'Prayagraj', 'Uttar Pradesh', 25.4448, 81.8432, 32, '08:00-16:00', '["Maize","Soybean","Jowar"]', 4, 6],
    ['Meerut Mandi Center', 'Main Market Yard, Meerut', 'Meerut', 'Uttar Pradesh', 28.98, 77.7064, 33, '08:00-16:00', '["Maize","Wheat","Cotton"]', 6, 6],
    ['Shahjahanpur Mandi Center', 'Main Market Yard, Shahjahanpur', 'Shahjahanpur', 'Uttar Pradesh', 27.8817, 79.9092, 24, '08:00-16:00', '["Rice","Cotton","Soybean","Groundnut"]', 2, 7],
    ['Sitapur Mandi Center', 'Main Market Yard, Sitapur', 'Sitapur', 'Uttar Pradesh', 27.5619, 80.6826, 46, '08:00-16:00', '["Rice","Wheat","Sugarcane","Maize","Turmeric"]', 2, 6],
    ['Ludhiana Mandi Center', 'Main Market Yard, Ludhiana', 'Ludhiana', 'Punjab', 30.912, 75.8538, 22, '08:00-16:00', '["Wheat","Sugarcane","Turmeric"]', 6, 9],
    ['Amritsar Mandi Center', 'Main Market Yard, Amritsar', 'Amritsar', 'Punjab', 31.6223, 74.8753, 43, '08:00-16:00', '["Groundnut","Sugarcane","Cotton"]', 3, 6],
    ['Jalandhar Mandi Center', 'Main Market Yard, Jalandhar', 'Jalandhar', 'Punjab', 31.3256, 75.5792, 22, '08:00-16:00', '["Maize","Sugarcane","Mustard"]', 3, 7],
    ['Patiala Mandi Center', 'Main Market Yard, Patiala', 'Patiala', 'Punjab', 30.3362, 76.3922, 34, '08:00-16:00', '["Cotton","Rice","Wheat","Soybean","Mustard"]', 2, 6],
    ['Bathinda Mandi Center', 'Main Market Yard, Bathinda', 'Bathinda', 'Punjab', 30.2075, 74.9389, 36, '08:00-16:00', '["Maize","Sugarcane","Wheat","Cotton"]', 5, 7],
    ['Moga Mandi Center', 'Main Market Yard, Moga', 'Moga', 'Punjab', 30.8138, 75.1688, 38, '08:00-16:00', '["Turmeric","Soybean","Sugarcane"]', 6, 5],
    ['Sangrur Mandi Center', 'Main Market Yard, Sangrur', 'Sangrur', 'Punjab', 30.2451, 75.8449, 24, '08:00-16:00', '["Rice","Sugarcane","Cotton","Groundnut","Soybean"]', 2, 9],
    ['Barnala Mandi Center', 'Main Market Yard, Barnala', 'Barnala', 'Punjab', 30.3745, 75.5487, 22, '08:00-16:00', '["Sugarcane","Rice","Turmeric","Cotton"]', 6, 6],
    ['Firozpur Mandi Center', 'Main Market Yard, Firozpur', 'Firozpur', 'Punjab', 30.9257, 74.6131, 23, '08:00-16:00', '["Wheat","Rice","Maize","Groundnut","Jowar"]', 2, 8],
    ['Abohar Mandi Center', 'Main Market Yard, Abohar', 'Abohar', 'Punjab', 30.1445, 74.1955, 44, '08:00-16:00', '["Mustard","Maize","Sugarcane","Wheat","Turmeric"]', 2, 5],
    ['Karnal Mandi Center', 'Main Market Yard, Karnal', 'Karnal', 'Haryana', 29.692, 76.9845, 46, '08:00-16:00', '["Mustard","Rice","Cotton","Turmeric","Wheat"]', 5, 6],
    ['Kurukshetra Mandi Center', 'Main Market Yard, Kurukshetra', 'Kurukshetra', 'Haryana', 29.9657, 76.837, 42, '08:00-16:00', '["Turmeric","Cotton","Groundnut","Maize"]', 5, 7],
    ['Ambala Mandi Center', 'Main Market Yard, Ambala', 'Ambala', 'Haryana', 30.361, 76.7978, 28, '08:00-16:00', '["Rice","Wheat","Maize","Mustard"]', 4, 6],
    ['Hisar Mandi Center', 'Main Market Yard, Hisar', 'Hisar', 'Haryana', 29.1539, 75.7229, 24, '08:00-16:00', '["Cotton","Wheat","Mustard"]', 4, 6],
    ['Sirsa Mandi Center', 'Main Market Yard, Sirsa', 'Sirsa', 'Haryana', 29.5349, 75.029, 44, '08:00-16:00', '["Sugarcane","Soybean","Jowar","Mustard","Maize"]', 2, 5],
    ['Rohtak Mandi Center', 'Main Market Yard, Rohtak', 'Rohtak', 'Haryana', 28.8945, 76.5892, 22, '08:00-16:00', '["Wheat","Rice","Cotton"]', 6, 7],
    ['Kaithal Mandi Center', 'Main Market Yard, Kaithal', 'Kaithal', 'Haryana', 29.8015, 76.3996, 38, '08:00-16:00', '["Wheat","Rice","Soybean"]', 2, 7],
    ['Fatehabad Mandi Center', 'Main Market Yard, Fatehabad', 'Fatehabad', 'Haryana', 29.5153, 75.4555, 33, '08:00-16:00', '["Maize","Soybean","Wheat","Cotton","Turmeric"]', 5, 6],
    ['Jind Mandi Center', 'Main Market Yard, Jind', 'Jind', 'Haryana', 29.3158, 76.315, 31, '08:00-16:00', '["Turmeric","Soybean","Maize"]', 2, 9],
    ['Yamunanagar Mandi Center', 'Main Market Yard, Yamunanagar', 'Yamunanagar', 'Haryana', 30.128, 77.2837, 24, '08:00-16:00', '["Soybean","Cotton","Maize","Sugarcane","Wheat"]', 4, 6],
    ['Kota Mandi Center', 'Main Market Yard, Kota', 'Kota', 'Rajasthan', 25.1825, 75.8391, 27, '08:00-16:00', '["Rice","Turmeric","Cotton"]', 6, 6],
    ['Jaipur Mandi Center', 'Main Market Yard, Jaipur', 'Jaipur', 'Rajasthan', 26.9196, 75.7878, 21, '08:00-16:00', '["Wheat","Jowar","Cotton"]', 4, 7],
    ['Sri Ganganagar Mandi Center', 'Main Market Yard, Sri Ganganagar', 'Sri Ganganagar', 'Rajasthan', 29.9201, 73.875, 23, '08:00-16:00', '["Turmeric","Maize","Groundnut","Cotton"]', 5, 8],
    ['Hanumangarh Mandi Center', 'Main Market Yard, Hanumangarh', 'Hanumangarh', 'Rajasthan', 29.5818, 74.3294, 31, '08:00-16:00', '["Cotton","Groundnut","Turmeric"]', 4, 7],
    ['Alwar Mandi Center', 'Main Market Yard, Alwar', 'Alwar', 'Rajasthan', 27.5625, 76.625, 43, '08:00-16:00', '["Cotton","Maize","Sugarcane","Mustard","Soybean"]', 3, 6],
    ['Bharatpur Mandi Center', 'Main Market Yard, Bharatpur', 'Bharatpur', 'Rajasthan', 27.2173, 77.4901, 47, '08:00-16:00', '["Soybean","Rice","Cotton","Sugarcane"]', 5, 9],
    ['Bikaner Mandi Center', 'Main Market Yard, Bikaner', 'Bikaner', 'Rajasthan', 28.0176, 73.3149, 39, '08:00-16:00', '["Mustard","Wheat","Jowar","Maize"]', 4, 5],
    ['Sikar Mandi Center', 'Main Market Yard, Sikar', 'Sikar', 'Rajasthan', 27.6121, 75.14, 45, '08:00-16:00', '["Rice","Mustard","Turmeric"]', 3, 6],
    ['Jodhpur Mandi Center', 'Main Market Yard, Jodhpur', 'Jodhpur', 'Rajasthan', 26.2684, 73.0059, 35, '08:00-16:00', '["Sugarcane","Cotton","Mustard","Groundnut"]', 6, 7],
    ['Udaipur Mandi Center', 'Main Market Yard, Udaipur', 'Udaipur', 'Rajasthan', 24.5858, 73.7135, 27, '08:00-16:00', '["Maize","Sugarcane","Wheat"]', 5, 7],
    ['Unjha Mandi Center', 'Main Market Yard, Unjha', 'Unjha', 'Gujarat', 23.8037, 72.391, 36, '08:00-16:00', '["Turmeric","Rice","Wheat","Sugarcane"]', 5, 7],
    ['Rajkot Mandi Center', 'Main Market Yard, Rajkot', 'Rajkot', 'Gujarat', 22.2916, 70.7932, 40, '08:00-16:00', '["Turmeric","Wheat","Mustard","Cotton","Jowar"]', 5, 8],
    ['Gondal Mandi Center', 'Main Market Yard, Gondal', 'Gondal', 'Gujarat', 21.9607, 70.8025, 29, '08:00-16:00', '["Rice","Wheat","Maize","Cotton"]', 6, 9],
    ['Junagadh Mandi Center', 'Main Market Yard, Junagadh', 'Junagadh', 'Gujarat', 21.5197, 70.4598, 21, '08:00-16:00', '["Rice","Mustard","Jowar"]', 3, 6],
    ['Dahod Mandi Center', 'Main Market Yard, Dahod', 'Dahod', 'Gujarat', 22.8328, 74.2599, 39, '08:00-16:00', '["Cotton","Sugarcane","Wheat","Rice"]', 5, 9],
    ['Rajpipla Mandi Center', 'Main Market Yard, Rajpipla', 'Rajpipla', 'Gujarat', 21.8667, 73.5, 41, '08:00-16:00', '["Cotton","Turmeric","Rice","Jowar"]', 5, 7],
    ['Himmatnagar Mandi Center', 'Main Market Yard, Himmatnagar', 'Himmatnagar', 'Gujarat', 23.5989, 72.966, 30, '08:00-16:00', '["Cotton","Mustard","Turmeric","Soybean"]', 2, 8],
    ['Jamnagar Mandi Center', 'Main Market Yard, Jamnagar', 'Jamnagar', 'Gujarat', 22.4729, 70.0667, 46, '08:00-16:00', '["Sugarcane","Jowar","Turmeric","Groundnut"]', 6, 8],
    ['Bhavnagar Mandi Center', 'Main Market Yard, Bhavnagar', 'Bhavnagar', 'Gujarat', 21.7629, 72.1533, 25, '08:00-16:00', '["Jowar","Rice","Turmeric"]', 4, 7],
    ['Mehsana Mandi Center', 'Main Market Yard, Mehsana', 'Mehsana', 'Gujarat', 23.5986, 72.3847, 30, '08:00-16:00', '["Jowar","Rice","Soybean"]', 4, 6],
    ['Gulabbagh Mandi Center', 'Main Market Yard, Gulabbagh', 'Gulabbagh', 'Bihar', 25.7881, 87.5329, 30, '08:00-16:00', '["Cotton","Turmeric","Groundnut"]', 3, 5],
    ['Muzaffarpur Mandi Center', 'Main Market Yard, Muzaffarpur', 'Muzaffarpur', 'Bihar', 26.1226, 85.3906, 33, '08:00-16:00', '["Rice","Sugarcane","Groundnut","Cotton"]', 5, 5],
    ['Begusarai Mandi Center', 'Main Market Yard, Begusarai', 'Begusarai', 'Bihar', 25.4185, 86.1339, 39, '08:00-16:00', '["Cotton","Sugarcane","Mustard","Jowar"]', 2, 8],
    ['Gaya Mandi Center', 'Main Market Yard, Gaya', 'Gaya', 'Bihar', 24.7969, 85.0038, 33, '08:00-16:00', '["Rice","Turmeric","Jowar"]', 3, 7],
    ['Katihar Mandi Center', 'Main Market Yard, Katihar', 'Katihar', 'Bihar', 25.5385, 87.5704, 41, '08:00-16:00', '["Mustard","Turmeric","Wheat","Maize"]', 3, 5],
    ['Forbesganj Mandi Center', 'Main Market Yard, Forbesganj', 'Forbesganj', 'Bihar', 26.3025, 87.2656, 22, '08:00-16:00', '["Rice","Wheat","Mustard"]', 2, 8],
    ['Sitamarhi Mandi Center', 'Main Market Yard, Sitamarhi', 'Sitamarhi', 'Bihar', 26.5936, 85.4906, 49, '08:00-16:00', '["Rice","Wheat","Sugarcane","Soybean"]', 4, 7],
    ['Aurangabad Mandi Center', 'Main Market Yard, Aurangabad', 'Aurangabad', 'Bihar', 24.752, 84.3742, 24, '08:00-16:00', '["Cotton","Mustard","Maize"]', 4, 5],
    ['Arrah Mandi Center', 'Main Market Yard, Arrah', 'Arrah', 'Bihar', 25.5563, 84.6633, 44, '08:00-16:00', '["Mustard","Wheat","Cotton","Turmeric","Rice"]', 5, 9],
    ['Bhagalpur Mandi Center', 'Main Market Yard, Bhagalpur', 'Bhagalpur', 'Bihar', 25.2445, 86.9718, 36, '08:00-16:00', '["Jowar","Mustard","Maize","Rice","Wheat"]', 6, 7],
    ['Sambalpur Mandi Center', 'Main Market Yard, Sambalpur', 'Sambalpur', 'Odisha', 21.4653, 83.9757, 46, '08:00-16:00', '["Groundnut","Cotton","Rice","Wheat","Jowar"]', 5, 7],
    ['Bargarh Mandi Center', 'Main Market Yard, Bargarh', 'Bargarh', 'Odisha', 21.3335, 83.6191, 21, '08:00-16:00', '["Cotton","Soybean","Rice"]', 2, 5],
    ['Balangir Mandi Center', 'Main Market Yard, Balangir', 'Balangir', 'Odisha', 20.7042, 83.4903, 29, '08:00-16:00', '["Maize","Wheat","Soybean","Cotton","Rice"]', 6, 9],
    ['Cuttack Mandi Center', 'Main Market Yard, Cuttack', 'Cuttack', 'Odisha', 20.465, 85.8793, 48, '08:00-16:00', '["Rice","Wheat","Mustard","Maize"]', 2, 8],
    ['Bhawanipatna Mandi Center', 'Main Market Yard, Bhawanipatna', 'Bhawanipatna', 'Odisha', 19.9072, 83.167, 28, '08:00-16:00', '["Turmeric","Jowar","Mustard","Rice","Sugarcane"]', 4, 7],
    ['Rayagada Mandi Center', 'Main Market Yard, Rayagada', 'Rayagada', 'Odisha', 19.1713, 83.4143, 44, '08:00-16:00', '["Rice","Wheat","Groundnut","Mustard","Turmeric"]', 5, 8],
    ['Jeypore Mandi Center', 'Main Market Yard, Jeypore', 'Jeypore', 'Odisha', 18.8563, 82.5716, 26, '08:00-16:00', '["Groundnut","Cotton","Soybean","Jowar"]', 6, 7],
    ['Berhampur Mandi Center', 'Main Market Yard, Berhampur', 'Berhampur', 'Odisha', 19.3115, 84.7929, 32, '08:00-16:00', '["Wheat","Mustard","Rice"]', 6, 9],
    ['Dhenkanal Mandi Center', 'Main Market Yard, Dhenkanal', 'Dhenkanal', 'Odisha', 20.6574, 85.5969, 39, '08:00-16:00', '["Rice","Sugarcane","Wheat","Mustard"]', 3, 5],
    ['Keonjhar Mandi Center', 'Main Market Yard, Keonjhar', 'Keonjhar', 'Odisha', 21.6318, 85.5969, 35, '08:00-16:00', '["Rice","Jowar","Mustard","Wheat","Cotton"]', 3, 7],
    ['Salem Mandi Center', 'Main Market Yard, Salem', 'Salem', 'Tamil Nadu', 11.6538, 78.1554, 35, '08:00-16:00', '["Sugarcane","Wheat","Jowar","Mustard","Cotton"]', 2, 5],
    ['Dindigul Mandi Center', 'Main Market Yard, Dindigul', 'Dindigul', 'Tamil Nadu', 10.369, 77.9804, 43, '08:00-16:00', '["Wheat","Rice","Jowar"]', 4, 8],
    ['Erode Mandi Center', 'Main Market Yard, Erode', 'Erode', 'Tamil Nadu', 11.3428, 77.7274, 40, '08:00-16:00', '["Rice","Turmeric","Wheat","Maize"]', 6, 7],
    ['Coimbatore Mandi Center', 'Main Market Yard, Coimbatore', 'Coimbatore', 'Tamil Nadu', 11.0055, 76.9661, 49, '08:00-16:00', '["Rice","Cotton","Sugarcane","Mustard"]', 6, 9],
    ['Madurai Mandi Center', 'Main Market Yard, Madurai', 'Madurai', 'Tamil Nadu', 9.919, 78.1195, 44, '08:00-16:00', '["Maize","Rice","Cotton"]', 4, 6],
    ['Tiruchirappalli Mandi Center', 'Main Market Yard, Tiruchirappalli', 'Tiruchirappalli', 'Tamil Nadu', 10.8155, 78.6965, 40, '08:00-16:00', '["Groundnut","Turmeric","Maize","Mustard"]', 5, 7],
    ['Villupuram Mandi Center', 'Main Market Yard, Villupuram', 'Villupuram', 'Tamil Nadu', 11.9398, 79.4924, 31, '08:00-16:00', '["Maize","Wheat","Jowar","Cotton"]', 4, 9],
    ['Thanjavur Mandi Center', 'Main Market Yard, Thanjavur', 'Thanjavur', 'Tamil Nadu', 10.7852, 79.1391, 24, '08:00-16:00', '["Groundnut","Cotton","Wheat"]', 5, 7],
    ['Virudhunagar Mandi Center', 'Main Market Yard, Virudhunagar', 'Virudhunagar', 'Tamil Nadu', 9.5851, 77.9579, 43, '08:00-16:00', '["Cotton","Maize","Wheat","Sugarcane"]', 2, 6],
    ['Tirunelveli Mandi Center', 'Main Market Yard, Tirunelveli', 'Tirunelveli', 'Tamil Nadu', 8.7274, 77.6838, 44, '08:00-16:00', '["Soybean","Maize","Sugarcane"]', 4, 6],
    ['Raipur Mandi Center', 'Main Market Yard, Raipur', 'Raipur', 'Chhattisgarh', 21.2333, 81.6333, 42, '08:00-16:00', '["Maize","Sugarcane","Soybean"]', 3, 7],
    ['Dhamtari Mandi Center', 'Main Market Yard, Dhamtari', 'Dhamtari', 'Chhattisgarh', 20.7072, 81.5487, 25, '08:00-16:00', '["Soybean","Groundnut","Rice"]', 3, 5],
    ['Jagdalpur Mandi Center', 'Main Market Yard, Jagdalpur', 'Jagdalpur', 'Chhattisgarh', 19.0814, 82.0213, 39, '08:00-16:00', '["Rice","Turmeric","Sugarcane"]', 5, 7],
    ['Rajnandgaon Mandi Center', 'Main Market Yard, Rajnandgaon', 'Rajnandgaon', 'Chhattisgarh', 21.0969, 81.0289, 28, '08:00-16:00', '["Sugarcane","Turmeric","Groundnut","Soybean"]', 4, 9],
    ['Durg Mandi Center', 'Main Market Yard, Durg', 'Durg', 'Chhattisgarh', 21.1915, 81.2762, 20, '08:00-16:00', '["Cotton","Rice","Jowar","Mustard"]', 3, 5],
    ['Bilaspur Mandi Center', 'Main Market Yard, Bilaspur', 'Bilaspur', 'Chhattisgarh', 22.08, 82.1554, 22, '08:00-16:00', '["Maize","Turmeric","Sugarcane","Soybean","Wheat"]', 4, 9],
    ['Mahasamund Mandi Center', 'Main Market Yard, Mahasamund', 'Mahasamund', 'Chhattisgarh', 21.1074, 82.0948, 22, '08:00-16:00', '["Groundnut","Sugarcane","Mustard","Rice"]', 3, 6],
    ['Kanker Mandi Center', 'Main Market Yard, Kanker', 'Kanker', 'Chhattisgarh', 20.2719, 81.4918, 20, '08:00-16:00', '["Sugarcane","Turmeric","Mustard"]', 4, 8],
    ['Korba Mandi Center', 'Main Market Yard, Korba', 'Korba', 'Chhattisgarh', 22.3458, 82.6963, 37, '08:00-16:00', '["Sugarcane","Wheat","Turmeric"]', 2, 9],
    ['Saraipali Mandi Center', 'Main Market Yard, Saraipali', 'Saraipali', 'Chhattisgarh', 21.3153, 83.0063, 43, '08:00-16:00', '["Turmeric","Rice","Cotton","Sugarcane","Jowar"]', 3, 9],
    ['Ranchi Mandi Center', 'Main Market Yard, Ranchi', 'Ranchi', 'Jharkhand', 23.3432, 85.3094, 29, '08:00-16:00', '["Soybean","Cotton","Mustard"]', 3, 9],
    ['Jamshedpur Mandi Center', 'Main Market Yard, Jamshedpur', 'Jamshedpur', 'Jharkhand', 22.8028, 86.1855, 24, '08:00-16:00', '["Sugarcane","Cotton","Jowar"]', 6, 5],
    ['Bokaro Mandi Center', 'Main Market Yard, Bokaro', 'Bokaro', 'Jharkhand', 23.6693, 86.1516, 35, '08:00-16:00', '["Sugarcane","Soybean","Cotton","Turmeric"]', 2, 5],
    ['Dumka Mandi Center', 'Main Market Yard, Dumka', 'Dumka', 'Jharkhand', 24.2678, 87.2485, 22, '08:00-16:00', '["Groundnut","Rice","Turmeric","Mustard"]', 3, 8],
    ['Hazaribagh Mandi Center', 'Main Market Yard, Hazaribagh', 'Hazaribagh', 'Jharkhand', 23.9924, 85.3616, 41, '08:00-16:00', '["Soybean","Mustard","Maize","Cotton"]', 5, 9],
    ['Daltonganj Mandi Center', 'Main Market Yard, Daltonganj', 'Daltonganj', 'Jharkhand', 24.0397, 84.0658, 40, '08:00-16:00', '["Rice","Wheat","Mustard"]', 5, 8],
    ['Giridih Mandi Center', 'Main Market Yard, Giridih', 'Giridih', 'Jharkhand', 24.1862, 86.3088, 21, '08:00-16:00', '["Groundnut","Turmeric","Mustard"]', 2, 8],
    ['Chaibasa Mandi Center', 'Main Market Yard, Chaibasa', 'Chaibasa', 'Jharkhand', 22.5504, 85.8025, 45, '08:00-16:00', '["Cotton","Sugarcane","Turmeric"]', 3, 5],
    ['Gumla Mandi Center', 'Main Market Yard, Gumla', 'Gumla', 'Jharkhand', 23.0427, 84.5443, 25, '08:00-16:00', '["Soybean","Turmeric","Groundnut","Rice","Sugarcane"]', 2, 5],
    ['Lohardaga Mandi Center', 'Main Market Yard, Lohardaga', 'Lohardaga', 'Jharkhand', 23.4331, 84.6799, 38, '08:00-16:00', '["Sugarcane","Wheat","Mustard"]', 2, 9],
    ['Malda Mandi Center', 'Main Market Yard, Malda', 'Malda', 'West Bengal', 25.0045, 88.1457, 38, '08:00-16:00', '["Cotton","Groundnut","Maize"]', 4, 6],
    ['Bardhaman Mandi Center', 'Main Market Yard, Bardhaman', 'Bardhaman', 'West Bengal', 23.2557, 87.8569, 31, '08:00-16:00', '["Soybean","Cotton","Turmeric","Groundnut"]', 5, 7],
    ['Siliguri Mandi Center', 'Main Market Yard, Siliguri', 'Siliguri', 'West Bengal', 26.71, 88.4285, 48, '08:00-16:00', '["Mustard","Cotton","Turmeric","Sugarcane","Groundnut"]', 5, 5],
    ['Kharagpur Mandi Center', 'Main Market Yard, Kharagpur', 'Kharagpur', 'West Bengal', 22.3397, 87.325, 33, '08:00-16:00', '["Cotton","Groundnut","Maize","Rice"]', 2, 5],
    ['Bankura Mandi Center', 'Main Market Yard, Bankura', 'Bankura', 'West Bengal', 23.2324, 87.0716, 25, '08:00-16:00', '["Sugarcane","Wheat","Mustard","Rice","Jowar"]', 4, 9],
    ['Midnapore Mandi Center', 'Main Market Yard, Midnapore', 'Midnapore', 'West Bengal', 22.4211, 87.3226, 23, '08:00-16:00', '["Groundnut","Soybean","Wheat","Sugarcane","Rice"]', 4, 6],
    ['Cooch Behar Mandi Center', 'Main Market Yard, Cooch Behar', 'Cooch Behar', 'West Bengal', 26.3254, 89.4451, 27, '08:00-16:00', '["Groundnut","Maize","Wheat"]', 5, 7],
    ['Krishnanagar Mandi Center', 'Main Market Yard, Krishnanagar', 'Krishnanagar', 'West Bengal', 23.4058, 88.4907, 31, '08:00-16:00', '["Rice","Wheat","Cotton","Sugarcane","Mustard"]', 5, 6],
    ['Balurghat Mandi Center', 'Main Market Yard, Balurghat', 'Balurghat', 'West Bengal', 25.221, 88.7773, 44, '08:00-16:00', '["Soybean","Sugarcane","Rice"]', 5, 8],
    ['Purulia Mandi Center', 'Main Market Yard, Purulia', 'Purulia', 'West Bengal', 23.3306, 86.363, 44, '08:00-16:00', '["Jowar","Sugarcane","Soybean"]', 2, 5],
    ['Guwahati Mandi Center', 'Main Market Yard, Guwahati', 'Guwahati', 'Assam', 26.1844, 91.7458, 49, '08:00-16:00', '["Maize","Wheat","Turmeric","Soybean"]', 5, 6],
    ['Jorhat Mandi Center', 'Main Market Yard, Jorhat', 'Jorhat', 'Assam', 26.7575, 94.2031, 28, '08:00-16:00', '["Mustard","Groundnut","Cotton","Turmeric"]', 2, 6],
    ['Nagaon Mandi Center', 'Main Market Yard, Nagaon', 'Nagaon', 'Assam', 26.35, 92.6667, 20, '08:00-16:00', '["Rice","Cotton","Wheat","Mustard","Maize"]', 3, 5],
    ['Dibrugarh Mandi Center', 'Main Market Yard, Dibrugarh', 'Dibrugarh', 'Assam', 27.4799, 94.9084, 41, '08:00-16:00', '["Rice","Wheat","Mustard","Jowar"]', 3, 7],
    ['Silchar Mandi Center', 'Main Market Yard, Silchar', 'Silchar', 'Assam', 24.8273, 92.7979, 32, '08:00-16:00', '["Mustard","Wheat","Cotton"]', 4, 7],
    ['Tezpur Mandi Center', 'Main Market Yard, Tezpur', 'Tezpur', 'Assam', 26.6333, 92.8, 26, '08:00-16:00', '["Maize","Sugarcane","Wheat","Soybean","Cotton"]', 5, 5],
    ['Bongaigaon Mandi Center', 'Main Market Yard, Bongaigaon', 'Bongaigaon', 'Assam', 26.477, 90.5581, 30, '08:00-16:00', '["Groundnut","Maize","Mustard","Jowar"]', 5, 8],
    ['Barpeta Mandi Center', 'Main Market Yard, Barpeta', 'Barpeta', 'Assam', 26.3229, 91.0063, 33, '08:00-16:00', '["Sugarcane","Turmeric","Mustard","Groundnut","Soybean"]', 6, 6],
    ['Kharupetia Mandi Center', 'Main Market Yard, Kharupetia', 'Kharupetia', 'Assam', 26.5184, 92.1472, 47, '08:00-16:00', '["Maize","Turmeric","Soybean","Rice","Jowar"]', 6, 7],
    ['Gauripur Mandi Center', 'Main Market Yard, Gauripur', 'Gauripur', 'Assam', 26.0833, 89.9612, 31, '08:00-16:00', '["Mustard","Rice","Jowar"]', 6, 7],
    ['Warangal Mandi Center', 'Near Bus Stand, Hanamkonda', 'Warangal', 'Telangana', 17.9689, 79.5941, 25, '08:00-17:00', '["Rice","Maize","Cotton","Turmeric"]', 3, 7.5],
    ['Karimnagar Procurement Hub', 'Market Yard, Karimnagar Town', 'Karimnagar', 'Telangana', 18.4386, 79.1288, 20, '07:00-16:00', '["Rice","Sugarcane","Cotton","Soybean"]', 2, 8.0],
    ['Nizamabad Krishi Center', 'Agriculture Market Committee, Nizamabad', 'Nizamabad', 'Telangana', 18.6725, 78.0941, 15, '08:00-15:00', '["Soybean","Wheat","Rice","Turmeric"]', 2, 9.0],
    ['Medak District Center', 'Sangareddy Road, Medak', 'Medak', 'Telangana', 18.0453, 78.2608, 18, '08:00-16:00', '["Rice","Cotton","Maize","Jowar"]', 2, 8.5],
    ['Khammam Agri Market', 'Wyra Road, Khammam', 'Khammam', 'Telangana', 17.2473, 80.1514, 22, '07:00-17:00', '["Rice","Chilli","Cotton","Groundnut"]', 3, 7.0],
    ['Pune Agri Market', 'Shivaji Nagar, Pune', 'Pune', 'Maharashtra', 18.5204, 73.8567, 30, '07:00-16:00', '["Wheat","Soybean","Onion"]', 4, 8.0],
    ['Ludhiana Grain Market', 'Gill Road, Ludhiana', 'Ludhiana', 'Punjab', 30.9010, 75.8573, 40, '06:00-18:00', '["Wheat","Rice","Maize"]', 5, 6.0],
    ['Bengaluru APMC', 'Yeshwanthpur, Bengaluru', 'Bengaluru Urban', 'Karnataka', 13.0285, 77.5409, 35, '08:00-17:00', '["Ragi","Groundnut","Turmeric"]', 4, 7.0],
    ['Chennai Koyambedu Market', 'Koyambedu, Chennai', 'Chennai', 'Tamil Nadu', 13.0674, 80.1917, 50, '05:00-15:00', '["Rice","Sugarcane","Groundnut"]', 6, 5.5],
    ['Bhubaneswar Krishi Mandi', 'Unit 1, Bhubaneswar', 'Khurda', 'Odisha', 20.2961, 85.8245, 25, '07:00-16:00', '["Rice","Mustard","Jute"]', 3, 6.5],
  ];
  for (const c of centers) {
    await prepareRun('INSERT INTO procurement_centers (name, address, district, state, location_lat, location_lng, capacity_per_slot, operating_hours, crops_accepted, active_counters, avg_processing_minutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', c);
  }
  console.log(`✅ Inserted ${centers.length} procurement centers`);

  // ─── Bookings + Tokens ───
  const bookings = [
    [1, 1, today, '09:00', 'Rice', 15.0, 'queued', 1],
    [2, 1, today, '09:00', 'Maize', 8.0, 'queued', 2],
    [3, 2, today, '10:00', 'Rice', 20.0, 'in_progress', 1],
    [4, 3, today, '08:00', 'Soybean', 5.0, 'completed', 1],
    [5, 4, today, '11:00', 'Cotton', 12.0, 'booked', 3],
    [6, 5, today, '09:00', 'Rice', 18.0, 'queued', 1],
    [7, 1, today, '10:00', 'Groundnut', 6.0, 'booked', 3],
    [8, 2, today, '10:00', 'Cotton', 10.0, 'queued', 2],
    [9, 4, today, '11:00', 'Wheat', 7.0, 'booked', 4],
    [10, 5, today, '10:00', 'Chilli', 4.0, 'booked', 2],
    [1, 1, tomorrow, '08:00', 'Rice', 15.0, 'booked', 1],
    [2, 1, tomorrow, '08:00', 'Turmeric', 5.0, 'booked', 2],
    [6, 5, tomorrow, '09:00', 'Chilli', 10.0, 'booked', 1],
  ];

  if (!sampleData) bookings.length = 0;
  for (let idx = 0; idx < bookings.length; idx++) {
    const b = bookings[idx];
    const result = await prepareRun(
      'INSERT INTO bookings (farmer_id, center_id, slot_date, slot_time, crop_type, estimated_quantity, status, queue_position) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', b
    );
    const tokenCode = `AQ-${String(idx + 1).padStart(4, '0')}-DEMO`;
    const qrData = JSON.stringify({ token: tokenCode, booking: result.lastInsertRowid, date: b[2], time: b[3] });
    const tokenStatus = b[6] === 'completed' ? 'used' : (b[6] === 'cancelled' ? 'cancelled' : 'active');
    const tokenResult = await prepareRun('INSERT INTO tokens (booking_id, token_code, qr_data, status) VALUES (?, ?, ?, ?)', [result.lastInsertRowid, tokenCode, qrData, tokenStatus]);
    await prepareRun('UPDATE bookings SET token_id = ? WHERE id = ?', [tokenResult.lastInsertRowid, result.lastInsertRowid]);
  }
  console.log(`✅ Inserted ${bookings.length} bookings with tokens`);

  // ─── Government Schemes ───
  const schemes = [
    ['PM-KISAN', 'पीएम-किसान', 'పీఎం-కిసాన్', 'Direct income support of ₹6,000 per year in three equal installments to all land-holding farmer families.', 'सभी भूमिधारक किसान परिवारों को तीन समान किस्तों में प्रति वर्ष ₹6,000 की प्रत्यक्ष आय सहायता।', 'అన్ని భూమి కలిగిన రైతు కుటుంబాలకు మూడు సమాన వాయిదాలలో సంవత్సరానికి ₹6,000 ప్రత్యక్ష ఆదాయ మద్దతు.', 'All land-holding farmer families with cultivable land.', 'कृषि योग्य भूमि वाले सभी भूमिधारक किसान परिवार।', 'సాగు భూమి ఉన్న అన్ని భూమి కలిగిన రైతు కుటుంబాలు.', '["Aadhaar Card","Land Records / Pattadar Passbook","Bank Account Details","Mobile Number"]', 'https://pmkisan.gov.in', 'cash'],
    ['PM Fasal Bima Yojana (PMFBY)', 'प्रधानमंत्री फसल बीमा योजना', 'ప్రధానమంత్రి ఫసల్ బీమా యోజన', 'Crop insurance scheme providing financial support to farmers suffering crop loss due to natural calamities, pests, and diseases.', 'प्राकृतिक आपदाओं, कीटों और रोगों के कारण फसल हानि से पीड़ित किसानों को वित्तीय सहायता प्रदान करने वाली फसल बीमा योजना।', 'ప్రకృతి వైపరీత్యాలు, తెగుళ్లు మరియు వ్యాధుల వల్ల పంట నష్టానికి గురైన రైతులకు ఆర్థిక మద్దతు అందించే పంట బీమా పథకం.', 'All farmers growing notified crops in notified areas.', 'अधिसूचित क्षेत्रों में अधिसूचित फसलें उगाने वाले सभी किसान।', 'నోటిఫై చేయబడిన ప్రాంతాలలో నోటిఫై చేయబడిన పంటలు పండించే అన్ని రైతులు.', '["Aadhaar Card","Land Records","Bank Account","Sowing Certificate","Previous Season Crop Details"]', 'https://pmfby.gov.in', 'shield'],
    ['Kisan Credit Card (KCC)', 'किसान क्रेडिट कार्ड', 'కిసాన్ క్రెడిట్ కార్డ్', 'Provides farmers with affordable credit for agricultural needs including crop production and post-harvest expenses.', 'किसानों को फसल उत्पादन और कटाई के बाद के खर्चों सहित कृषि आवश्यकताओं के लिए किफायती ऋण प्रदान करता है।', 'రైతులకు పంట ఉత్పత్తి మరియు కోత అనంతర ఖర్చులతో సహా వ్యవసాయ అవసరాలకు సరసమైన రుణం అందిస్తుంది.', 'All farmers — individual/joint borrowers who are owner-cultivators.', 'सभी किसान — व्यक्तिगत/संयुक्त उधारकर्ता जो मालिक-किसान हैं।', 'వ్యక్తిగత/సంయుక్త రుణగ్రహీతలు అయిన అన్ని రైతులు-యజమాని-సాగుదారులు.', '["Aadhaar Card","Land Records","Passport Photo","Application Form","Identity Proof"]', 'https://www.pmkisan.gov.in/KCC', 'credit-card'],
    ['Soil Health Card Scheme', 'मृदा स्वास्थ्य कार्ड योजना', 'నేల ఆరోగ్య కార్డ్ పథకం', 'Provides soil health cards carrying information on nutrient status and fertilizer recommendations.', 'पोषक तत्वों की स्थिति और उर्वरक सिफारिशों की जानकारी वाले मृदा स्वास्थ्य कार्ड प्रदान करता है।', 'పోషక స్థితి మరియు ఎరువుల సిఫారసులపై సమాచారాన్ని కలిగి ఉన్న నేల ఆరోగ్య కార్డులను అందిస్తుంది.', 'All farmers across the country.', 'देश भर के सभी किसान।', 'దేశవ్యాప్తంగా అన్ని రైతులు.', '["Aadhaar Card","Land Details","Contact Information"]', 'https://soilhealth.dac.gov.in', 'leaf'],
    ['e-NAM (National Agriculture Market)', 'ई-नाम (राष्ट्रीय कृषि बाजार)', 'ఈ-నామ్ (జాతీయ వ్యవసాయ మార్కెట్)', 'Pan-India electronic trading portal linking APMC mandis to create a unified national market for agricultural commodities.', 'कृषि वस्तुओं के लिए एकीकृत राष्ट्रीय बाजार बनाने के लिए APMC मंडियों को जोड़ने वाला अखिल भारतीय इलेक्ट्रॉनिक व्यापार पोर्टल।', 'వ్యవసాయ వస్తువులకు ఏకీకృత జాతీయ మార్కెట్‌ను సృష్టించడానికి APMC మండీలను అనుసంధానం చేసే ఎలక్ట్రానిక్ ట్రేడింగ్ పోర్టల్.', 'Farmers, traders, and buyers registered with APMC mandis.', 'APMC मंडियों में पंजीकृत किसान, व्यापारी और खरीदार।', 'APMC మండీలలో నమోదైన రైతులు, వ్యాపారులు మరియు కొనుగోలుదారులు.', '["Aadhaar Card","Bank Account","Mobile Number","APMC Registration"]', 'https://enam.gov.in', 'globe'],
    ['Rythu Bandhu (Telangana)', 'रायतु बंधु (तेलंगाना)', 'రైతు బంధు (తెలంగాణ)', 'Telangana state scheme providing ₹10,000 per acre per year to land-owning farmers for investment in agriculture.', 'कृषि में निवेश के लिए भूमिधारक किसानों को प्रति एकड़ प्रति वर्ष ₹10,000 प्रदान करने वाली तेलंगाना राज्य योजना।', 'వ్యవసాయంలో పెట్టుబడి కోసం భూమి కలిగిన రైతులకు ఎకరానికి సంవత్సరానికి ₹10,000 అందించే తెలంగాణ రాష్ట్ర పథకం.', 'All land-owning farmers in Telangana state.', 'तेलंगाना राज्य में सभी भूमिधारक किसान।', 'తెలంగాణ రాష్ట్రంలోని అన్ని భూమి కలిగిన రైతులు.', '["Aadhaar Card","Land Records (Pattadar Passbook)","Bank Account","Ration Card"]', 'https://treasury.telangana.gov.in/rythu-bandhu', 'award'],
  ];
  for (const s of schemes) {
    await prepareRun('INSERT INTO schemes (title, title_hi, title_te, description, description_hi, description_te, eligibility, eligibility_hi, eligibility_te, required_documents, link, icon) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', s);
  }
  console.log(`✅ Inserted ${schemes.length} government schemes`);

  // ─── Notifications ───
  const notifications = [
    [1, 'booking_confirmed', 'Booking Confirmed', 'Your slot at Warangal Mandi Center on ' + today + ' at 09:00 is confirmed.', 0],
    [1, 'queue_update', 'Queue Update', 'You are now #1 in the queue at Warangal Mandi Center.', 0],
    [2, 'booking_confirmed', 'Booking Confirmed', 'Your slot at Warangal Mandi Center on ' + today + ' at 09:00 is confirmed.', 1],
    [3, 'turn_arrived', 'Your Turn!', 'Your token has been scanned at Karimnagar Procurement Hub. You are being served.', 0],
    [4, 'booking_completed', 'Procurement Complete', 'Your soybean procurement at Nizamabad Krishi Center has been completed.', 1],
  ];
  if (!sampleData) notifications.length = 0;
  for (const n of notifications) {
    await prepareRun('INSERT INTO notifications (farmer_id, type, title, message, is_read) VALUES (?, ?, ?, ?, ?)', n);
  }
  console.log(`✅ Inserted ${notifications.length} notifications`);

  console.log('\n🌾 Database seeded successfully!\n');
}

if (require.main === module) {
  seed().catch(err => { console.error('Seed error:', err); process.exit(1); });
}

module.exports = { seed };
