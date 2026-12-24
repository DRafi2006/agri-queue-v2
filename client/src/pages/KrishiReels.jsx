import React, { useState, useRef, useEffect } from 'react';
import './KrishiReels.css';

const REELS_DATA = [
  {
    id: 1,
    url: '/reels/reel1.mp4',
    title: 'Farmer Success Story',
    description: 'A quick look into the daily life and success of our local farmers! 🌾🚜',
    author: '@AgriTech_India',
    likes: '12.4k',
    comments: '342'
  },
  {
    id: 2,
    url: '/reels/reel2.mp4',
    title: 'Modern Techniques',
    description: 'Implementing modern techniques to increase yield and reduce water usage. 💧🌱',
    author: '@KisanExpert',
    likes: '8.1k',
    comments: '128'
  },
  {
    id: 3,
    url: '/reels/reel3.mp4',
    title: 'Crop Inspection',
    description: 'Always check the roots and early leaves for signs of pest damage. 🐛🔍',
    author: '@FarmMachinery',
    likes: '45.2k',
    comments: '1.2k'
  },
  {
    id: 4,
    url: '/reels/reel4.mp4',
    title: 'Organic Farming',
    description: 'Going organic! Here is how we prepare our natural fertilizers. 🍃🐄',
    author: '@OrganicKisan',
    likes: '22.1k',
    comments: '550'
  },
  {
    id: 5,
    url: '/reels/reel5.mp4',
    title: 'Harvest Season',
    description: 'The golden fields are ready! Harvest season is the best season. 🌾🌾',
    author: '@PunjabFarms',
    likes: '33.4k',
    comments: '890'
  },
  {
    id: 6,
    url: '/reels/reel6.mp4',
    title: 'Smart Irrigation',
    description: 'Setting up drip irrigation to save water and money. Every drop counts! 💦🌿',
    author: '@SmartAgri',
    likes: '15.6k',
    comments: '210'
  },
  {
    id: 7,
    url: '/reels/reel7.mp4',
    title: 'Soil Health',
    description: 'Healthy soil means healthy crops. Learn how to test your soil pH! 🧪🌱',
    author: '@SoilDocs',
    likes: '9.2k',
    comments: '105'
  },
  {
    id: 8,
    url: '/reels/reel8.mp4',
    title: 'Market Day',
    description: 'Taking our fresh produce to the Mandi. Hard work pays off! 🍅🥕💵',
    author: '@KisanMitra',
    likes: '50.1k',
    comments: '2.4k'
  },
  {
    id: 9,
    url: 'https://assets.mixkit.co/videos/44922/44922-720.mp4',
    title: 'Dairy Cows Grazing On A Grassy Field On A Farm',
    description: 'Dairy Cows Grazing On A Grassy Field On A Farm — daily care and sustainable practices in livestock and poultry farming. 🐄🐓',
    author: '@AgriTech_India',
    likes: '28.4k',
    comments: '867'
  },
  {
    id: 10,
    url: 'https://assets.mixkit.co/videos/26284/26284-720.mp4',
    title: 'Field Of Wheat Before The Harvest Season',
    description: 'Field Of Wheat Before The Harvest Season — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@KisanExpert',
    likes: '44.6k',
    comments: '849'
  },
  {
    id: 11,
    url: 'https://assets.mixkit.co/videos/23781/23781-720.mp4',
    title: 'Machines Harvesting A Wheat Field',
    description: 'Machines Harvesting A Wheat Field — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@FarmMachinery',
    likes: '29.3k',
    comments: '306'
  },
  {
    id: 12,
    url: 'https://assets.mixkit.co/videos/10221/10221-720.mp4',
    title: 'Machine Working Harvesting Corn Fields',
    description: 'Machine Working Harvesting Corn Fields — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@OrganicKisan',
    likes: '36.3k',
    comments: '466'
  },
  {
    id: 13,
    url: 'https://assets.mixkit.co/videos/8297/8297-720.mp4',
    title: 'Wheat Field Ready For Harvesting',
    description: 'Wheat Field Ready For Harvesting — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@PunjabFarms',
    likes: '31.9k',
    comments: '502'
  },
  {
    id: 14,
    url: 'https://assets.mixkit.co/videos/7860/7860-720.mp4',
    title: 'A Field Of Wheat Crops',
    description: 'A Field Of Wheat Crops — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@SmartAgri',
    likes: '35.2k',
    comments: '65'
  },
  {
    id: 15,
    url: 'https://assets.mixkit.co/videos/7834/7834-720.mp4',
    title: 'Field Of Wheat Ready For Harvesting',
    description: 'Field Of Wheat Ready For Harvesting — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@SoilDocs',
    likes: '32.6k',
    comments: '1019'
  },
  {
    id: 16,
    url: 'https://assets.mixkit.co/videos/7831/7831-720.mp4',
    title: 'Corn Field Before Harvest',
    description: 'Corn Field Before Harvest — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@KisanMitra',
    likes: '32.3k',
    comments: '1016'
  },
  {
    id: 17,
    url: 'https://assets.mixkit.co/videos/9767/9767-720.mp4',
    title: 'Aerial View Of A Tractor Preparing The Soil',
    description: 'Aerial View Of A Tractor Preparing The Soil — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@KrishiVigyan',
    likes: '37.9k',
    comments: '992'
  },
  {
    id: 18,
    url: 'https://assets.mixkit.co/videos/47663/47663-720.mp4',
    title: 'Agronomist Takes Pre Harvest Vineyard Samples',
    description: 'Agronomist Takes Pre Harvest Vineyard Samples — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@GreenHarvest',
    likes: '20.5k',
    comments: '668'
  },
  {
    id: 19,
    url: 'https://assets.mixkit.co/videos/47106/47106-720.mp4',
    title: 'Large Farm Of Hens While Being Fed',
    description: 'Large Farm Of Hens While Being Fed — daily care and sustainable practices in livestock and poultry farming. 🐄🐓',
    author: '@ModernMandi',
    likes: '11.8k',
    comments: '111'
  },
  {
    id: 20,
    url: 'https://assets.mixkit.co/videos/45782/45782-720.mp4',
    title: 'A Mower Harvesting A Large Crop Of Wheat',
    description: 'A Mower Harvesting A Large Crop Of Wheat — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@BharatKisan',
    likes: '20.4k',
    comments: '747'
  },
  {
    id: 21,
    url: 'https://assets.mixkit.co/videos/45781/45781-720.mp4',
    title: 'Close Up Of A Mower Harvesting Wheat',
    description: 'Close Up Of A Mower Harvesting Wheat — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@CropCare_Hub',
    likes: '20.3k',
    comments: '746'
  },
  {
    id: 22,
    url: 'https://assets.mixkit.co/videos/41397/41397-720.mp4',
    title: 'Farm Fields In An Aerial View On A Cloudy Day',
    description: 'Farm Fields In An Aerial View On A Cloudy Day — real-world agriculture and rural farming practices. 🌾🚜',
    author: '@AgriDrone',
    likes: '4.9k',
    comments: '282'
  },
  {
    id: 23,
    url: 'https://assets.mixkit.co/videos/37007/37007-720.mp4',
    title: 'Women Working In A Vegetable Greenhouse',
    description: 'Women Working In A Vegetable Greenhouse — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@DesiFarming',
    likes: '35.9k',
    comments: '792'
  },
  {
    id: 24,
    url: 'https://assets.mixkit.co/videos/35854/35854-720.mp4',
    title: 'Flying Over Fields Of Crops Being Watered',
    description: 'Flying Over Fields Of Crops Being Watered — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@HydroGreenhouse',
    likes: '14.6k',
    comments: '619'
  },
  {
    id: 25,
    url: 'https://assets.mixkit.co/videos/26539/26539-720.mp4',
    title: 'Rows Of Crops In A Vineyard',
    description: 'Rows Of Crops In A Vineyard — horticulture and specialty crop care before market delivery. 🍇🍓',
    author: '@AgriTech_India',
    likes: '23.1k',
    comments: '124'
  },
  {
    id: 26,
    url: 'https://assets.mixkit.co/videos/24774/24774-720.mp4',
    title: 'Grape Leaves After Harvest',
    description: 'Grape Leaves After Harvest — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@KisanExpert',
    likes: '34.6k',
    comments: '319'
  },
  {
    id: 27,
    url: 'https://assets.mixkit.co/videos/22656/22656-720.mp4',
    title: 'Harvesting Potato Crops',
    description: 'Harvesting Potato Crops — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@FarmMachinery',
    likes: '10.8k',
    comments: '161'
  },
  {
    id: 28,
    url: 'https://assets.mixkit.co/videos/17427/17427-720.mp4',
    title: 'Wheat Crop Close Up',
    description: 'Wheat Crop Close Up — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@OrganicKisan',
    likes: '4.9k',
    comments: '812'
  },
  {
    id: 29,
    url: 'https://assets.mixkit.co/videos/17423/17423-720.mp4',
    title: 'Wheat Crops In The Sunset',
    description: 'Wheat Crops In The Sunset — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@PunjabFarms',
    likes: '4.5k',
    comments: '808'
  },
  {
    id: 30,
    url: 'https://assets.mixkit.co/videos/17421/17421-720.mp4',
    title: 'Wheat Crops Close Up',
    description: 'Wheat Crops Close Up — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@SmartAgri',
    likes: '4.3k',
    comments: '806'
  },
  {
    id: 31,
    url: 'https://assets.mixkit.co/videos/16023/16023-720.mp4',
    title: 'Hands Checking The Wheat Crops',
    description: 'Hands Checking The Wheat Crops — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@SoilDocs',
    likes: '5.5k',
    comments: '388'
  },
  {
    id: 32,
    url: 'https://assets.mixkit.co/videos/15992/15992-720.mp4',
    title: 'Wheat Crops And The Sky',
    description: 'Wheat Crops And The Sky — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@KisanMitra',
    likes: '2.4k',
    comments: '357'
  },
  {
    id: 33,
    url: 'https://assets.mixkit.co/videos/15198/15198-720.mp4',
    title: 'Farmer Holding Rice',
    description: 'Farmer Holding Rice — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@KrishiVigyan',
    likes: '17.0k',
    comments: '543'
  },
  {
    id: 34,
    url: 'https://assets.mixkit.co/videos/11931/11931-720.mp4',
    title: 'Greenhouse Full Of Tomato Plants',
    description: 'Greenhouse Full Of Tomato Plants — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@GreenHarvest',
    likes: '19.3k',
    comments: '216'
  },
  {
    id: 35,
    url: 'https://assets.mixkit.co/videos/8599/8599-720.mp4',
    title: 'Aerial View Of Sunny Countryside Farm Fields',
    description: 'Aerial View Of Sunny Countryside Farm Fields — real-world agriculture and rural farming practices. 🌾🚜',
    author: '@ModernMandi',
    likes: '15.1k',
    comments: '804'
  },
  {
    id: 36,
    url: 'https://assets.mixkit.co/videos/8300/8300-720.mp4',
    title: 'Wheat Before Harvest',
    description: 'Wheat Before Harvest — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@BharatKisan',
    likes: '32.2k',
    comments: '505'
  },
  {
    id: 37,
    url: 'https://assets.mixkit.co/videos/8293/8293-720.mp4',
    title: 'Vineyard Before Harvest',
    description: 'Vineyard Before Harvest — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@CropCare_Hub',
    likes: '31.5k',
    comments: '498'
  },
  {
    id: 38,
    url: 'https://assets.mixkit.co/videos/47274/47274-720.mp4',
    title: 'Worker In A Greenhouse Watering Young Plants With A Hose',
    description: 'Worker In A Greenhouse Watering Young Plants With A Hose — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@AgriDrone',
    likes: '28.6k',
    comments: '279'
  },
  {
    id: 39,
    url: 'https://assets.mixkit.co/videos/38427/38427-720.mp4',
    title: 'Tractor Passing Over A Dirt Field',
    description: 'Tractor Passing Over A Dirt Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@DesiFarming',
    likes: '36.9k',
    comments: '252'
  },
  {
    id: 40,
    url: 'https://assets.mixkit.co/videos/36984/36984-720.mp4',
    title: 'Woman Looking At Farm Fields',
    description: 'Woman Looking At Farm Fields — real-world agriculture and rural farming practices. 🌾🚜',
    author: '@HydroGreenhouse',
    likes: '33.6k',
    comments: '769'
  },
  {
    id: 41,
    url: 'https://assets.mixkit.co/videos/32193/32193-720.mp4',
    title: 'Agronomists Working Outdoors In The Crop Field',
    description: 'Agronomists Working Outdoors In The Crop Field — real-world agriculture and rural farming practices. 🌾🚜',
    author: '@AgriTech_India',
    likes: '24.5k',
    comments: '878'
  },
  {
    id: 42,
    url: 'https://assets.mixkit.co/videos/25137/25137-720.mp4',
    title: 'Tractor Plowing An Agricultural Field',
    description: 'Tractor Plowing An Agricultural Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@KisanExpert',
    likes: '23.9k',
    comments: '682'
  },
  {
    id: 43,
    url: 'https://assets.mixkit.co/videos/25075/25075-720.mp4',
    title: 'Harvesting Large Fields Of Crops With Tractor',
    description: 'Harvesting Large Fields Of Crops With Tractor — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@FarmMachinery',
    likes: '17.7k',
    comments: '620'
  },
  {
    id: 44,
    url: 'https://assets.mixkit.co/videos/25061/25061-720.mp4',
    title: 'Tractor Working And Plowing The Field',
    description: 'Tractor Working And Plowing The Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@OrganicKisan',
    likes: '16.3k',
    comments: '606'
  },
  {
    id: 45,
    url: 'https://assets.mixkit.co/videos/25060/25060-720.mp4',
    title: 'Red Big Tractor Plowing The Field',
    description: 'Red Big Tractor Plowing The Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@PunjabFarms',
    likes: '16.2k',
    comments: '605'
  },
  {
    id: 46,
    url: 'https://assets.mixkit.co/videos/21643/21643-720.mp4',
    title: 'Farm Workers In A Field Of Trees',
    description: 'Farm Workers In A Field Of Trees — real-world agriculture and rural farming practices. 🌾🚜',
    author: '@SmartAgri',
    likes: '3.5k',
    comments: '128'
  },
  {
    id: 47,
    url: 'https://assets.mixkit.co/videos/21530/21530-720.mp4',
    title: 'Harvester Moving Through A Finished Field',
    description: 'Harvester Moving Through A Finished Field — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@SoilDocs',
    likes: '39.2k',
    comments: '995'
  },
  {
    id: 48,
    url: 'https://assets.mixkit.co/videos/17927/17927-720.mp4',
    title: 'Tractor Working On The Agricultural Field',
    description: 'Tractor Working On The Agricultural Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@KisanMitra',
    likes: '7.9k',
    comments: '332'
  },
  {
    id: 49,
    url: 'https://assets.mixkit.co/videos/17727/17727-720.mp4',
    title: 'Harvesting A Red Flower Field',
    description: 'Harvesting A Red Flower Field — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@KrishiVigyan',
    likes: '34.9k',
    comments: '132'
  },
  {
    id: 50,
    url: 'https://assets.mixkit.co/videos/16033/16033-720.mp4',
    title: 'Tractor Working On A Field Full Shot',
    description: 'Tractor Working On A Field Full Shot — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@GreenHarvest',
    likes: '6.5k',
    comments: '398'
  },
  {
    id: 51,
    url: 'https://assets.mixkit.co/videos/15187/15187-720.mp4',
    title: 'Harvester Moving Through A Field',
    description: 'Harvester Moving Through A Field — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@ModernMandi',
    likes: '15.9k',
    comments: '532'
  },
  {
    id: 52,
    url: 'https://assets.mixkit.co/videos/15088/15088-720.mp4',
    title: 'Tractor Driving Along A Dusty Field',
    description: 'Tractor Driving Along A Dusty Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@BharatKisan',
    likes: '6.0k',
    comments: '433'
  },
  {
    id: 53,
    url: 'https://assets.mixkit.co/videos/14794/14794-720.mp4',
    title: 'Tractor Working In The Field With Sunbeams',
    description: 'Tractor Working In The Field With Sunbeams — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@CropCare_Hub',
    likes: '23.6k',
    comments: '139'
  },
  {
    id: 54,
    url: 'https://assets.mixkit.co/videos/14733/14733-720.mp4',
    title: 'Tractor Fertilizing The Field',
    description: 'Tractor Fertilizing The Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@AgriDrone',
    likes: '17.5k',
    comments: '78'
  },
  {
    id: 55,
    url: 'https://assets.mixkit.co/videos/13854/13854-720.mp4',
    title: 'Watering The Plant With A Hose In The Greenhouse',
    description: 'Watering The Plant With A Hose In The Greenhouse — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@DesiFarming',
    likes: '23.6k',
    comments: '179'
  },
  {
    id: 56,
    url: 'https://assets.mixkit.co/videos/10328/10328-720.mp4',
    title: 'Tractor Crosses A Green Field',
    description: 'Tractor Crosses A Green Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@HydroGreenhouse',
    likes: '47.0k',
    comments: '573'
  },
  {
    id: 57,
    url: 'https://assets.mixkit.co/videos/10158/10158-720.mp4',
    title: 'A Blue Tractor Working On An Agricultural Field',
    description: 'A Blue Tractor Working On An Agricultural Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@AgriTech_India',
    likes: '30.0k',
    comments: '403'
  },
  {
    id: 58,
    url: 'https://assets.mixkit.co/videos/10015/10015-720.mp4',
    title: 'Tractor Preparing An Agricultural Field',
    description: 'Tractor Preparing An Agricultural Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@KisanExpert',
    likes: '15.7k',
    comments: '260'
  },
  {
    id: 59,
    url: 'https://assets.mixkit.co/videos/9943/9943-720.mp4',
    title: 'Agricultural Crop Fields In The Valley',
    description: 'Agricultural Crop Fields In The Valley — real-world agriculture and rural farming practices. 🌾🚜',
    author: '@FarmMachinery',
    likes: '8.5k',
    comments: '188'
  },
  {
    id: 60,
    url: 'https://assets.mixkit.co/videos/8183/8183-720.mp4',
    title: 'Tractor Working In A Dusty Field',
    description: 'Tractor Working In A Dusty Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@OrganicKisan',
    likes: '20.5k',
    comments: '388'
  },
  {
    id: 61,
    url: 'https://assets.mixkit.co/videos/8177/8177-720.mp4',
    title: 'Red Tractor Working A Field',
    description: 'Red Tractor Working A Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@PunjabFarms',
    likes: '19.9k',
    comments: '382'
  },
  {
    id: 62,
    url: 'https://assets.mixkit.co/videos/7740/7740-720.mp4',
    title: 'Tractor Preparing To Spray A Field',
    description: 'Tractor Preparing To Spray A Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@SmartAgri',
    likes: '23.2k',
    comments: '925'
  },
  {
    id: 63,
    url: 'https://assets.mixkit.co/videos/7738/7738-720.mp4',
    title: 'Tractor Moving Through A Field',
    description: 'Tractor Moving Through A Field — modern field preparation and farm machinery in action. 🚜🌾',
    author: '@SoilDocs',
    likes: '23.0k',
    comments: '923'
  },
  {
    id: 64,
    url: 'https://assets.mixkit.co/videos/2122/2122-720.mp4',
    title: 'Crop Fields At Sunrise',
    description: 'Crop Fields At Sunrise — real-world agriculture and rural farming practices. 🌾🚜',
    author: '@KisanMitra',
    likes: '25.4k',
    comments: '207'
  },
  {
    id: 65,
    url: 'https://assets.mixkit.co/videos/25070/25070-720.mp4',
    title: 'Flying Over Grain Silos And Sunflower Fields',
    description: 'Flying Over Grain Silos And Sunflower Fields — horticulture and specialty crop care before market delivery. 🍇🍓',
    author: '@KrishiVigyan',
    likes: '17.2k',
    comments: '615'
  },
  {
    id: 66,
    url: 'https://assets.mixkit.co/videos/17573/17573-720.mp4',
    title: 'Flying Over A Green Wheat Field',
    description: 'Flying Over A Green Wheat Field — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@GreenHarvest',
    likes: '19.5k',
    comments: '958'
  },
  {
    id: 67,
    url: 'https://assets.mixkit.co/videos/17522/17522-720.mp4',
    title: 'Flying Over A Wheat Field',
    description: 'Flying Over A Wheat Field — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@ModernMandi',
    likes: '14.4k',
    comments: '907'
  },
  {
    id: 68,
    url: 'https://assets.mixkit.co/videos/17120/17120-720.mp4',
    title: 'Flying Over A Golden Wheat Field',
    description: 'Flying Over A Golden Wheat Field — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@BharatKisan',
    likes: '21.2k',
    comments: '505'
  },
  {
    id: 69,
    url: 'https://assets.mixkit.co/videos/14249/14249-720.mp4',
    title: 'Farmer Village Aerial Shot',
    description: 'Farmer Village Aerial Shot — real-world agriculture and rural farming practices. 🌾🚜',
    author: '@CropCare_Hub',
    likes: '16.1k',
    comments: '574'
  },
  {
    id: 70,
    url: 'https://assets.mixkit.co/videos/10124/10124-720.mp4',
    title: 'Corn Fields Moved By The Wind Top Aerial Shot',
    description: 'Corn Fields Moved By The Wind Top Aerial Shot — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@AgriDrone',
    likes: '26.6k',
    comments: '369'
  },
  {
    id: 71,
    url: 'https://assets.mixkit.co/videos/47816/47816-720.mp4',
    title: 'Wheat Field With Grass Blowing In The Wind',
    description: 'Wheat Field With Grass Blowing In The Wind — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@DesiFarming',
    likes: '35.8k',
    comments: '821'
  },
  {
    id: 72,
    url: 'https://assets.mixkit.co/videos/47419/47419-720.mp4',
    title: 'Pile Of Juicy Fresh Strawberries After Harvesting',
    description: 'Pile Of Juicy Fresh Strawberries After Harvesting — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@HydroGreenhouse',
    likes: '43.1k',
    comments: '424'
  },
  {
    id: 73,
    url: 'https://assets.mixkit.co/videos/47079/47079-720.mp4',
    title: 'Planting Seeds In A Greenhouse',
    description: 'Planting Seeds In A Greenhouse — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@AgriTech_India',
    likes: '9.1k',
    comments: '84'
  },
  {
    id: 74,
    url: 'https://assets.mixkit.co/videos/46934/46934-720.mp4',
    title: 'Farmer Shows A Freshly Laid Egg',
    description: 'Farmer Shows A Freshly Laid Egg — daily care and sustainable practices in livestock and poultry farming. 🐄🐓',
    author: '@KisanExpert',
    likes: '41.6k',
    comments: '919'
  },
  {
    id: 75,
    url: 'https://assets.mixkit.co/videos/45542/45542-720.mp4',
    title: 'Two Roosters Walking Calmly Across A Farm',
    description: 'Two Roosters Walking Calmly Across A Farm — daily care and sustainable practices in livestock and poultry farming. 🐄🐓',
    author: '@FarmMachinery',
    likes: '43.4k',
    comments: '507'
  },
  {
    id: 76,
    url: 'https://assets.mixkit.co/videos/38410/38410-720.mp4',
    title: 'Peasant Walking Through A Wheat Field',
    description: 'Peasant Walking Through A Wheat Field — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@OrganicKisan',
    likes: '35.2k',
    comments: '235'
  },
  {
    id: 77,
    url: 'https://assets.mixkit.co/videos/36980/36980-720.mp4',
    title: 'Woman Using A Tablet At A Greenhouse',
    description: 'Woman Using A Tablet At A Greenhouse — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@PunjabFarms',
    likes: '33.2k',
    comments: '765'
  },
  {
    id: 78,
    url: 'https://assets.mixkit.co/videos/36967/36967-720.mp4',
    title: 'Agronomist Using A Tablet In The Greenhouse',
    description: 'Agronomist Using A Tablet In The Greenhouse — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@SmartAgri',
    likes: '31.9k',
    comments: '752'
  },
  {
    id: 79,
    url: 'https://assets.mixkit.co/videos/36962/36962-720.mp4',
    title: 'Happy Farmer Smiling While Holding Tomatoes On Hands',
    description: 'Happy Farmer Smiling While Holding Tomatoes On Hands — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@SoilDocs',
    likes: '31.4k',
    comments: '747'
  },
  {
    id: 80,
    url: 'https://assets.mixkit.co/videos/36957/36957-720.mp4',
    title: 'Farmer Checking Vegetables Quality In A Greenhouse',
    description: 'Farmer Checking Vegetables Quality In A Greenhouse — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@KisanMitra',
    likes: '30.9k',
    comments: '742'
  },
  {
    id: 81,
    url: 'https://assets.mixkit.co/videos/35853/35853-720.mp4',
    title: 'Slow Air Travel Over A Wide Field Of Corn',
    description: 'Slow Air Travel Over A Wide Field Of Corn — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@KrishiVigyan',
    likes: '14.5k',
    comments: '618'
  },
  {
    id: 82,
    url: 'https://assets.mixkit.co/videos/26541/26541-720.mp4',
    title: 'Vineyard Fields From Above',
    description: 'Vineyard Fields From Above — horticulture and specialty crop care before market delivery. 🍇🍓',
    author: '@GreenHarvest',
    likes: '23.3k',
    comments: '126'
  },
  {
    id: 83,
    url: 'https://assets.mixkit.co/videos/25038/25038-720.mp4',
    title: 'Modern Grain Silos In The Field',
    description: 'Modern Grain Silos In The Field — post-harvest grain storage and agricultural infrastructure. 🏭🌾',
    author: '@ModernMandi',
    likes: '14.0k',
    comments: '583'
  },
  {
    id: 84,
    url: 'https://assets.mixkit.co/videos/24745/24745-720.mp4',
    title: 'Ripe Grapes Before Harvest',
    description: 'Ripe Grapes Before Harvest — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@BharatKisan',
    likes: '31.7k',
    comments: '290'
  },
  {
    id: 85,
    url: 'https://assets.mixkit.co/videos/22655/22655-720.mp4',
    title: 'Harvesting Crops During A Heatwave',
    description: 'Harvesting Crops During A Heatwave — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@CropCare_Hub',
    likes: '10.7k',
    comments: '160'
  },
  {
    id: 86,
    url: 'https://assets.mixkit.co/videos/22437/22437-720.mp4',
    title: 'Wheat Field Being Harvested',
    description: 'Wheat Field Being Harvested — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@AgriDrone',
    likes: '35.9k',
    comments: '922'
  },
  {
    id: 87,
    url: 'https://assets.mixkit.co/videos/21673/21673-720.mp4',
    title: 'Agriculture Field With A Large Plantation',
    description: 'Agriculture Field With A Large Plantation — real-world agriculture and rural farming practices. 🌾🚜',
    author: '@DesiFarming',
    likes: '6.5k',
    comments: '158'
  },
  {
    id: 88,
    url: 'https://assets.mixkit.co/videos/21533/21533-720.mp4',
    title: 'Harvester Cutting Down Crops',
    description: 'Harvester Cutting Down Crops — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@HydroGreenhouse',
    likes: '39.5k',
    comments: '998'
  },
  {
    id: 89,
    url: 'https://assets.mixkit.co/videos/21532/21532-720.mp4',
    title: 'Combine Harvester Unloading',
    description: 'Combine Harvester Unloading — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@AgriTech_India',
    likes: '39.4k',
    comments: '997'
  },
  {
    id: 90,
    url: 'https://assets.mixkit.co/videos/17784/17784-720.mp4',
    title: 'Bottom View Of A Golden Wheat Field',
    description: 'Bottom View Of A Golden Wheat Field — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@KisanExpert',
    likes: '40.6k',
    comments: '189'
  },
  {
    id: 91,
    url: 'https://assets.mixkit.co/videos/17782/17782-720.mp4',
    title: 'Grapes Ready For Harvest In The Sunrise',
    description: 'Grapes Ready For Harvest In The Sunrise — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@FarmMachinery',
    likes: '40.4k',
    comments: '187'
  },
  {
    id: 92,
    url: 'https://assets.mixkit.co/videos/17764/17764-720.mp4',
    title: 'Sunset Over A Wheat Field',
    description: 'Sunset Over A Wheat Field — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@OrganicKisan',
    likes: '38.6k',
    comments: '169'
  },
  {
    id: 93,
    url: 'https://assets.mixkit.co/videos/17547/17547-720.mp4',
    title: 'Wheat Field At Sunrise',
    description: 'Wheat Field At Sunrise — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@PunjabFarms',
    likes: '16.9k',
    comments: '932'
  },
  {
    id: 94,
    url: 'https://assets.mixkit.co/videos/17268/17268-720.mp4',
    title: 'Industrial Greenhouse Farm',
    description: 'Industrial Greenhouse Farm — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@SmartAgri',
    likes: '36.0k',
    comments: '653'
  },
  {
    id: 95,
    url: 'https://assets.mixkit.co/videos/15385/15385-720.mp4',
    title: 'Corn Growing In A Field',
    description: 'Corn Growing In A Field — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@SoilDocs',
    likes: '35.7k',
    comments: '730'
  },
  {
    id: 96,
    url: 'https://assets.mixkit.co/videos/15199/15199-720.mp4',
    title: 'Lentil Harvest',
    description: 'Lentil Harvest — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@KisanMitra',
    likes: '17.1k',
    comments: '544'
  },
  {
    id: 97,
    url: 'https://assets.mixkit.co/videos/15129/15129-720.mp4',
    title: 'Harvester Unloading Crops',
    description: 'Harvester Unloading Crops — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@KrishiVigyan',
    likes: '10.1k',
    comments: '474'
  },
  {
    id: 98,
    url: 'https://assets.mixkit.co/videos/15030/15030-720.mp4',
    title: 'Farmer Inside A Harvester',
    description: 'Farmer Inside A Harvester — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@GreenHarvest',
    likes: '47.2k',
    comments: '375'
  },
  {
    id: 99,
    url: 'https://assets.mixkit.co/videos/11969/11969-720.mp4',
    title: 'Looking Down Over A Corn Field',
    description: 'Looking Down Over A Corn Field — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@ModernMandi',
    likes: '23.1k',
    comments: '254'
  },
  {
    id: 100,
    url: 'https://assets.mixkit.co/videos/11968/11968-720.mp4',
    title: 'Farm In Africa With Crops',
    description: 'Farm In Africa With Crops — real-world agriculture and rural farming practices. 🌾🚜',
    author: '@BharatKisan',
    likes: '23.0k',
    comments: '253'
  },
  {
    id: 101,
    url: 'https://assets.mixkit.co/videos/11967/11967-720.mp4',
    title: 'Corn Field In Africa After The Rain',
    description: 'Corn Field In Africa After The Rain — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@CropCare_Hub',
    likes: '22.9k',
    comments: '252'
  },
  {
    id: 102,
    url: 'https://assets.mixkit.co/videos/11934/11934-720.mp4',
    title: 'Corn Field In Africa',
    description: 'Corn Field In Africa — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@AgriDrone',
    likes: '19.6k',
    comments: '219'
  },
  {
    id: 103,
    url: 'https://assets.mixkit.co/videos/11761/11761-720.mp4',
    title: 'Harvest Berries',
    description: 'Harvest Berries — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@DesiFarming',
    likes: '2.3k',
    comments: '46'
  },
  {
    id: 104,
    url: 'https://assets.mixkit.co/videos/11291/11291-720.mp4',
    title: 'Misty Hills And Rice Fields',
    description: 'Misty Hills And Rice Fields — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@HydroGreenhouse',
    likes: '2.3k',
    comments: '556'
  },
  {
    id: 105,
    url: 'https://assets.mixkit.co/videos/11277/11277-720.mp4',
    title: 'Rice Fields And The Mountains In Sri Lanka',
    description: 'Rice Fields And The Mountains In Sri Lanka — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@AgriTech_India',
    likes: '47.9k',
    comments: '542'
  },
  {
    id: 106,
    url: 'https://assets.mixkit.co/videos/9981/9981-720.mp4',
    title: 'Corn Fields On A Sunny Day Moving With The Wind',
    description: 'Corn Fields On A Sunny Day Moving With The Wind — healthy crop growth and careful monitoring for better yields. 🌱🌿',
    author: '@KisanExpert',
    likes: '12.3k',
    comments: '226'
  },
  {
    id: 107,
    url: 'https://assets.mixkit.co/videos/9202/9202-720.mp4',
    title: 'Woman Harvesting Vegetables In The Greenhouse',
    description: 'Woman Harvesting Vegetables In The Greenhouse — peak harvest operations across productive farmland. 🌾⚙️',
    author: '@FarmMachinery',
    likes: '28.4k',
    comments: '427'
  },
  {
    id: 108,
    url: 'https://assets.mixkit.co/videos/9017/9017-720.mp4',
    title: 'Greenhouse Worker Holds Crate Of Vegetables',
    description: 'Greenhouse Worker Holds Crate Of Vegetables — controlled growing and smart water management for healthier crops. 💧🌱',
    author: '@OrganicKisan',
    likes: '9.9k',
    comments: '242'
  }
];

const ReelVideo = ({ reel, isActive }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    if (isActive && videoRef.current) {
      videoRef.current.play().catch(e => console.log("Auto-play prevented", e));
      setIsPlaying(true);
    } else if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  }, [isActive]);

  const togglePlay = () => {
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="reel-container">
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.url}
        loop
        playsInline
        muted={false}
        onClick={togglePlay}
      />
      
      {!isPlaying && (
        <div className="play-button-overlay" onClick={togglePlay}>
          ▶
        </div>
      )}

      <div className="reel-ui">
        <div className="reel-info">
          <h3>{reel.author}</h3>
          <h4>{reel.title}</h4>
          <p>{reel.description}</p>
        </div>

        <div className="reel-actions">
          <div className="action-button" onClick={() => setIsLiked(!isLiked)}>
            <span className={`icon ${isLiked ? 'liked' : ''}`}>
              {isLiked ? '❤️' : '🤍'}
            </span>
            <span>{reel.likes}</span>
          </div>
          <div className="action-button">
            <span className="icon">💬</span>
            <span>{reel.comments}</span>
          </div>
          <div className="action-button">
            <span className="icon">↗️</span>
            <span>Share</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function KrishiReels() {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);

  const handleScroll = () => {
    if (!containerRef.current) return;
    
    // Calculate which reel is currently in view based on scroll position
    const { scrollTop, clientHeight } = containerRef.current;
    const newIndex = Math.round(scrollTop / clientHeight);
    
    if (newIndex !== activeIndex && newIndex >= 0 && newIndex < REELS_DATA.length) {
      setActiveIndex(newIndex);
    }
  };

  return (
    <div className="krishi-reels-page">
      <div className="reels-header">
        <h2>Krishi Reels</h2>
        <p>Learn new farming techniques</p>
      </div>
      
      <div 
        className="reels-scroll-container" 
        ref={containerRef}
        onScroll={handleScroll}
      >
        {REELS_DATA.map((reel, index) => (
          <ReelVideo 
            key={reel.id} 
            reel={reel} 
            isActive={index === activeIndex} 
          />
        ))}
      </div>
    </div>
  );
}
