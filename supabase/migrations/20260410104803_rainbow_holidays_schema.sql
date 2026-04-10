
/*
  # Rainbow Holidays Travel Agency - Complete Database Schema

  ## Tables Created
  1. **profiles** - Extended user profiles linked to auth.users
     - id, full_name, phone, role (user/admin), avatar_url
  2. **vehicles** - Fleet of vehicles for rent
     - id, name, type, image_url, price_per_day, seating_capacity, description, available, features (jsonb)
  3. **packages** - Kerala tour packages
     - id, name, days, destinations (text[]), price, description, image_url, itinerary (jsonb), highlights (text[]), available
  4. **bookings** - Customer bookings
     - id, user_id, booking_type (vehicle/package), vehicle_id, package_id, from_location, to_location, travel_date, return_date, num_passengers, total_price, status, payment_status, payment_id, notes
  5. **contacts** - Contact form submissions
     - id, name, phone, email, message, status (new/read/replied)
  6. **reviews** - Customer reviews
     - id, user_id, booking_id, vehicle_id, package_id, rating, comment, approved

  ## Security
  - RLS enabled on all tables
  - Policies for authenticated users and admins

  ## Notes
  - Seed data included for vehicles and packages
  - Admin role managed via profiles.role
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text DEFAULT '',
  phone text DEFAULT '',
  role text DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  avatar_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- Vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('car', 'bus', 'tempo_traveller', 'suv', 'van')),
  image_url text DEFAULT '',
  price_per_day numeric(10,2) NOT NULL DEFAULT 0,
  seating_capacity integer NOT NULL DEFAULT 4,
  description text DEFAULT '',
  available boolean DEFAULT true,
  features jsonb DEFAULT '[]',
  ac boolean DEFAULT true,
  fuel_type text DEFAULT 'diesel',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available vehicles"
  ON vehicles FOR SELECT
  USING (available = true);

CREATE POLICY "Admins can manage vehicles"
  ON vehicles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Packages table
CREATE TABLE IF NOT EXISTS packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  days integer NOT NULL DEFAULT 1,
  destinations text[] DEFAULT '{}',
  price numeric(10,2) NOT NULL DEFAULT 0,
  description text DEFAULT '',
  image_url text DEFAULT '',
  itinerary jsonb DEFAULT '[]',
  highlights text[] DEFAULT '{}',
  available boolean DEFAULT true,
  category text DEFAULT 'leisure' CHECK (category IN ('leisure', 'adventure', 'honeymoon', 'family', 'pilgrimage')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE packages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available packages"
  ON packages FOR SELECT
  USING (available = true);

CREATE POLICY "Admins can manage packages"
  ON packages FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  booking_type text NOT NULL CHECK (booking_type IN ('vehicle', 'package')),
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE SET NULL,
  package_id uuid REFERENCES packages(id) ON DELETE SET NULL,
  from_location text DEFAULT '',
  to_location text DEFAULT '',
  travel_date date NOT NULL,
  return_date date,
  num_passengers integer DEFAULT 1,
  total_price numeric(10,2) NOT NULL DEFAULT 0,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_id text DEFAULT '',
  customer_name text DEFAULT '',
  customer_phone text DEFAULT '',
  customer_email text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all bookings"
  ON bookings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Allow anonymous bookings (guest bookings)
CREATE POLICY "Anyone can create bookings"
  ON bookings FOR INSERT
  WITH CHECK (true);

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text DEFAULT '',
  email text DEFAULT '',
  message text NOT NULL,
  status text DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit contact form"
  ON contacts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view all contacts"
  ON contacts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update contacts"
  ON contacts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE SET NULL,
  package_id uuid REFERENCES packages(id) ON DELETE SET NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text DEFAULT '',
  reviewer_name text DEFAULT '',
  approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved reviews"
  ON reviews FOR SELECT
  USING (approved = true);

CREATE POLICY "Authenticated users can create reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage reviews"
  ON reviews FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Function to handle new user profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'user'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Seed Vehicles Data
INSERT INTO vehicles (name, type, image_url, price_per_day, seating_capacity, description, available, features, ac, fuel_type) VALUES
(
  'Toyota Innova Crysta',
  'suv',
  'https://images.pexels.com/photos/1638459/pexels-photo-1638459.jpeg?auto=compress&cs=tinysrgb&w=800',
  3500,
  7,
  'Premium SUV perfect for family trips and small group tours across Kerala. Comfortable, spacious and reliable.',
  true,
  '["AC", "Music System", "GPS Navigation", "Comfortable Seats", "Luggage Space"]',
  true,
  'diesel'
),
(
  'Tempo Traveller 12 Seater',
  'tempo_traveller',
  'https://images.pexels.com/photos/1280162/pexels-photo-1280162.jpeg?auto=compress&cs=tinysrgb&w=800',
  6000,
  12,
  'Ideal for medium group travel across Kerala. Features push-back seats and ample luggage space.',
  true,
  '["AC", "Push-Back Seats", "Music System", "GPS", "TV", "Curtains"]',
  true,
  'diesel'
),
(
  'Tempo Traveller 17 Seater',
  'tempo_traveller',
  'https://images.pexels.com/photos/1178448/pexels-photo-1178448.jpeg?auto=compress&cs=tinysrgb&w=800',
  8000,
  17,
  'Large tempo traveller for bigger groups. Perfect for corporate tours and group pilgrimages.',
  true,
  '["AC", "Push-Back Seats", "Music System", "GPS", "TV", "Curtains", "USB Charging"]',
  true,
  'diesel'
),
(
  'Luxury Coach Bus',
  'bus',
  'https://images.pexels.com/photos/1263348/pexels-photo-1263348.jpeg?auto=compress&cs=tinysrgb&w=800',
  15000,
  45,
  'Premium luxury coach for large group tours. Equipped with all modern amenities for a comfortable journey.',
  true,
  '["AC", "Reclining Seats", "Entertainment System", "GPS", "WiFi", "Restroom", "Luggage Bay"]',
  true,
  'diesel'
),
(
  'Maruti Swift Dzire',
  'car',
  'https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg?auto=compress&cs=tinysrgb&w=800',
  2000,
  4,
  'Compact sedan ideal for couples and small families. Economical and comfortable for city and outstation trips.',
  true,
  '["AC", "Music System", "GPS", "Comfortable Seats"]',
  true,
  'petrol'
),
(
  'Toyota Fortuner',
  'suv',
  'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=800',
  5500,
  7,
  'Premium full-size SUV for luxury travel. Best choice for honeymoon couples and VIP clients.',
  true,
  '["AC", "Leather Seats", "GPS Navigation", "Music System", "Sunroof", "4WD"]',
  true,
  'diesel'
),
(
  'Mini Bus 22 Seater',
  'bus',
  'https://images.pexels.com/photos/1033728/pexels-photo-1033728.jpeg?auto=compress&cs=tinysrgb&w=800',
  10000,
  22,
  'Perfect for medium-large groups. Ideal for school trips, corporate outings, and pilgrimage tours.',
  true,
  '["AC", "Music System", "GPS", "Comfortable Seats", "Luggage Space"]',
  true,
  'diesel'
),
(
  'Force Traveller Van',
  'van',
  'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=800',
  4500,
  9,
  'Spacious van ideal for small groups. Great for airport transfers and short packages.',
  true,
  '["AC", "Music System", "Push-Back Seats", "GPS"]',
  true,
  'diesel'
)
ON CONFLICT DO NOTHING;

-- Seed Packages Data
INSERT INTO packages (name, days, destinations, price, description, image_url, itinerary, highlights, available, category) VALUES
(
  'Best of Kerala - 5 Days',
  5,
  ARRAY['Kochi', 'Munnar', 'Thekkady', 'Alleppey'],
  12999,
  'Experience the essence of Kerala with this carefully crafted 5-day tour covering the most iconic destinations.',
  'https://images.pexels.com/photos/962464/pexels-photo-962464.jpeg?auto=compress&cs=tinysrgb&w=800',
  '[
    {"day": 1, "title": "Arrival in Kochi", "description": "Arrive at Cochin International Airport. Transfer to hotel. Evening visit to Fort Kochi, Chinese Fishing Nets, and Kathakali show."},
    {"day": 2, "title": "Kochi to Munnar", "description": "Drive to Munnar (130 km). En route visit Cheeyappara Waterfalls, Valara Waterfalls. Explore tea plantations. Visit Tea Museum."},
    {"day": 3, "title": "Munnar Sightseeing", "description": "Visit Mattupetty Dam, Echo Point, Kundala Lake, Top Station. Explore Eravikulam National Park (Rajamalai)."},
    {"day": 4, "title": "Munnar to Thekkady to Alleppey", "description": "Drive to Thekkady. Boat ride in Periyar Lake. Visit spice plantation. Evening drive to Alleppey."},
    {"day": 5, "title": "Alleppey Backwaters & Departure", "description": "Morning houseboat cruise through Alleppey backwaters. Enjoy Kerala breakfast. Transfer to Cochin airport for departure."}
  ]',
  ARRAY['Chinese Fishing Nets at Kochi', 'Tea Gardens of Munnar', 'Periyar Wildlife Sanctuary', 'Alleppey Houseboat Experience', 'Kathakali Cultural Show'],
  true,
  'leisure'
),
(
  'Wayanad & Coorg Explorer - 4 Days',
  4,
  ARRAY['Wayanad', 'Coorg', 'Ooty'],
  9999,
  'Explore the misty hills of Wayanad and the coffee plantations of Coorg in this exciting 4-day tour.',
  'https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=800',
  '[
    {"day": 1, "title": "Arrival & Wayanad", "description": "Arrive at Calicut Airport. Drive to Wayanad. Visit Edakkal Caves and Phantom Rock. Check-in to resort."},
    {"day": 2, "title": "Wayanad Exploration", "description": "Visit Banasura Sagar Dam, Soochipara Waterfalls, Chembra Peak trek (optional). Explore tribal villages."},
    {"day": 3, "title": "Wayanad to Coorg", "description": "Drive to Coorg. Visit Raja Tomb, Abbey Falls. Explore coffee and spice plantations. Evening leisure."},
    {"day": 4, "title": "Coorg Sightseeing & Departure", "description": "Visit Dubare Elephant Camp, Iruppu Falls, Talacauvery. Transfer to airport for departure."}
  ]',
  ARRAY['Edakkal Caves', 'Banasura Sagar Dam', 'Coffee Plantations of Coorg', 'Soochipara Waterfalls', 'Tribal Village Visit'],
  true,
  'adventure'
),
(
  'Kerala Honeymoon Special - 6 Days',
  6,
  ARRAY['Kochi', 'Munnar', 'Alleppey', 'Kovalam'],
  24999,
  'A romantic journey through Kerala designed for honeymooners. Private houseboat, candle-light dinners, and luxury stays.',
  'https://images.pexels.com/photos/1450353/pexels-photo-1450353.jpeg?auto=compress&cs=tinysrgb&w=800',
  '[
    {"day": 1, "title": "Romantic Arrival in Kochi", "description": "Welcome with flower bouquet. Private transfer to luxury hotel. Evening sunset cruise on Vembanad Lake."},
    {"day": 2, "title": "Kochi to Munnar", "description": "Scenic drive through Western Ghats. Visit tea gardens, spice shops. Candlelight dinner at mountain resort."},
    {"day": 3, "title": "Munnar Romance", "description": "Private trekking through tea estates. Visit Mattupetty Lake. Couple spa treatment. Bonfire evening."},
    {"day": 4, "title": "Munnar to Alleppey", "description": "Drive to Alleppey. Embark on private luxury houseboat. Candle-light dinner on backwaters under stars."},
    {"day": 5, "title": "Backwaters to Kovalam", "description": "Morning cruise. Drive to Kovalam Beach. Ayurvedic massage for couple. Sunset at lighthouse beach."},
    {"day": 6, "title": "Kovalam & Departure", "description": "Morning yoga on beach. Breakfast. Transfer to Trivandrum airport. Farewell with sweet memories."}
  ]',
  ARRAY['Private Luxury Houseboat', 'Couple Spa Treatment', 'Candle-light Dinners', 'Sunset Beach at Kovalam', 'Tea Garden Trek', 'Ayurvedic Massage'],
  true,
  'honeymoon'
),
(
  'Family Fun Kerala - 7 Days',
  7,
  ARRAY['Kochi', 'Munnar', 'Thekkady', 'Alleppey', 'Trivandrum'],
  34999,
  'A complete family package covering all major Kerala attractions. Kid-friendly activities and comfortable stays.',
  'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg?auto=compress&cs=tinysrgb&w=800',
  '[
    {"day": 1, "title": "Welcome to Kochi", "description": "Airport pickup. City tour including Marine Drive, Wonderla Theme Park (optional). Check-in to family hotel."},
    {"day": 2, "title": "Kochi to Munnar", "description": "Drive to Munnar. Visit Cheeyappara Waterfalls. Explore tea factory. Evening at resort with bonfire."},
    {"day": 3, "title": "Munnar Adventure Day", "description": "Eravikulam National Park for Nilgiri Tahr. Echo Point. Kids camping activity. Tea museum visit."},
    {"day": 4, "title": "Munnar to Thekkady", "description": "Drive to Thekkady. Elephant ride and spice plantation tour. Periyar boat ride. Bamboo rafting."},
    {"day": 5, "title": "Thekkady to Alleppey", "description": "Drive to Alleppey. Houseboat experience. Kids enjoy paddling. Traditional Kerala lunch on boat."},
    {"day": 6, "title": "Alleppey to Trivandrum", "description": "Drive to Trivandrum. Visit Napier Museum, Kerala Science and Technology Museum. Zoo visit."},
    {"day": 7, "title": "Kovalam Beach & Departure", "description": "Morning at Kovalam beach. Water sports for kids. Shopping. Transfer to airport."}
  ]',
  ARRAY['Elephant Rides', 'Houseboat Experience', 'Eravikulam National Park', 'Periyar Boat Ride', 'Bamboo Rafting', 'Wonderla Theme Park'],
  true,
  'family'
),
(
  'Pilgrimage Tour Kerala - 5 Days',
  5,
  ARRAY['Guruvayur', 'Sabarimala', 'Sree Padmanabhaswamy', 'Attukal'],
  15999,
  'A spiritually enriching journey covering the most sacred temples and pilgrimage sites in Kerala.',
  'https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=800',
  '[
    {"day": 1, "title": "Arrival & Guruvayur", "description": "Arrive at Cochin. Drive to Guruvayur. Evening darshan at Guruvayur Sree Krishna Temple. Stay near temple."},
    {"day": 2, "title": "Guruvayur to Thrissur", "description": "Morning pooja at Guruvayur. Drive to Thrissur. Visit Vadakkunnathan Temple, Thiruvambady Temple. Evening at Thrissur."},
    {"day": 3, "title": "Thrissur to Trivandrum", "description": "Drive to Trivandrum. Visit Sree Padmanabhaswamy Temple. Evening visit to Attukal Bhagavathy Temple."},
    {"day": 4, "title": "Trivandrum Temples", "description": "Visit Sarkara Devi Temple. Drive to Sabarimala base. Visit Pampa River. Evening prayers at Erumeli."},
    {"day": 5, "title": "Return Journey", "description": "Morning prayers. Drive back to Cochin via Kottayam. Visit Ettumanoor Mahadeva Temple. Departure."}
  ]',
  ARRAY['Guruvayur Temple Darshan', 'Sree Padmanabhaswamy Temple', 'Sabarimala Base Visit', 'Attukal Temple', 'Vadakkunnathan Temple'],
  true,
  'pilgrimage'
),
(
  'Munnar Hill Retreat - 3 Days',
  3,
  ARRAY['Munnar', 'Kodaikanal'],
  7999,
  'A refreshing short getaway to the queen of hill stations - Munnar. Perfect for weekend trips.',
  'https://images.pexels.com/photos/1271619/pexels-photo-1271619.jpeg?auto=compress&cs=tinysrgb&w=800',
  '[
    {"day": 1, "title": "Arrival in Munnar", "description": "Drive from Cochin to Munnar (130 km). Check-in. Evening at Munnar town. Visit Blossom International Park."},
    {"day": 2, "title": "Munnar Sightseeing", "description": "Visit Mattupetty Dam, Echo Point, Kundala Lake. Afternoon at Eravikulam National Park. Evening tea garden walk."},
    {"day": 3, "title": "Top Station & Departure", "description": "Visit Top Station with stunning views. Explore tea and spice shops. Return to Cochin for departure."}
  ]',
  ARRAY['Tea Garden Walks', 'Echo Point', 'Eravikulam National Park', 'Kundala Lake', 'Top Station Views'],
  true,
  'leisure'
)
ON CONFLICT DO NOTHING;

-- Seed approved reviews
INSERT INTO reviews (rating, comment, reviewer_name, approved, vehicle_id, package_id) 
SELECT 5, 'Amazing experience! The driver was professional and the vehicle was very clean. Highly recommend Rainbow Holidays!', 'Rajesh Kumar', true, id, NULL
FROM vehicles WHERE name = 'Toyota Innova Crysta' LIMIT 1;

INSERT INTO reviews (rating, comment, reviewer_name, approved, vehicle_id, package_id)
SELECT 5, 'Best Kerala tour package! Every detail was perfectly arranged. The houseboat experience was unforgettable.', 'Priya Sharma', true, NULL, id
FROM packages WHERE name = 'Kerala Honeymoon Special - 6 Days' LIMIT 1;

INSERT INTO reviews (rating, comment, reviewer_name, approved, vehicle_id, package_id)
SELECT 4, 'Very good service. The tempo traveller was comfortable for our group of 10 people. Will book again!', 'Mohammed Basheer', true, id, NULL
FROM vehicles WHERE name = 'Tempo Traveller 12 Seater' LIMIT 1;

INSERT INTO reviews (rating, comment, reviewer_name, approved, vehicle_id, package_id)
SELECT 5, 'Excellent family package! Kids loved the elephant ride and houseboat. Rainbow Holidays made our vacation perfect.', 'Anitha Nair', true, NULL, id
FROM packages WHERE name = 'Family Fun Kerala - 7 Days' LIMIT 1;
