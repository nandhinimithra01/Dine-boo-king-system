const express = require('express');
const router = express.Router();
const Restaurant = require('../models/Restaurant');
const Table = require('../models/Table');
const { protect, admin } = require('../middleware/authMiddleware');

// Auto-seed function if db is empty
const seedDatabase = async () => {
  try {
    const restaurantCount = await Restaurant.countDocuments();
    if (restaurantCount === 0) {
      console.log('Seeding initial restaurants and tables...');
      
      const seedRestaurants = [
        {
          name: "L'Aura - Fine Dining",
          description: "An elegant, Michelin-starred French and Italian culinary experience. Designed with classic architecture, soft jazz, and an extensive wine cellar.",
          cuisine: "French-Italian",
          rating: 4.8,
          image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
          address: "7th Avenue, Luxury District",
          phone: "+1 555-0192",
          priceRange: "$$$$",
          slots: ["12:00 PM", "02:00 PM", "06:00 PM", "08:00 PM", "10:00 PM"]
        },
        {
          name: "Spice Oasis - Buffet & Grill",
          description: "A grandiose international buffet presenting live tandoor, fresh seafood, teppanyaki grills, and a 20-foot dessert wall.",
          cuisine: "Global Buffet",
          rating: 4.5,
          image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
          address: "Grand Plaza, Ground Floor",
          phone: "+1 555-0134",
          priceRange: "$$$",
          slots: ["12:00 PM", "01:30 PM", "03:00 PM", "07:00 PM", "08:30 PM", "10:00 PM"]
        },
        {
          name: "The Glasshouse Café",
          description: "Sunlit botanical sanctuary serving specialty single-origin coffees, organic wraps, homemade croissants, and fresh green salads.",
          cuisine: "Cafe & Pastries",
          rating: 4.6,
          image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80",
          address: "Garden Arcade, Block B",
          phone: "+1 555-0177",
          priceRange: "$$",
          slots: ["09:00 AM", "11:00 AM", "01:00 PM", "03:00 PM", "05:00 PM"]
        },
        {
          name: "Altitude 45 - Rooftop Grill",
          description: "Located on the 45th floor, offering breathtaking panoramic skyline views, open-fire charcoal steaks, and bespoke craft cocktails.",
          cuisine: "Steakhouse & Rooftop",
          rating: 4.9,
          image: "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&w=800&q=80",
          address: "Sky Tower, Penthouse Level",
          phone: "+1 555-0185",
          priceRange: "$$$$",
          slots: ["06:00 PM", "08:00 PM", "10:00 PM", "12:00 AM"]
        }
      ];

      for (const restData of seedRestaurants) {
        const restaurant = await Restaurant.create(restData);
        
        // Define realistic tables with layout coordinates (x: 0-100, y: 0-100)
        const tables = [
          { tableNumber: "T1", capacity: 2, position: { x: 15, y: 20 } },
          { tableNumber: "T2", capacity: 2, position: { x: 15, y: 50 } },
          { tableNumber: "T3", capacity: 2, position: { x: 15, y: 80 } },
          { tableNumber: "T4", capacity: 4, position: { x: 50, y: 20 } },
          { tableNumber: "T5", capacity: 4, position: { x: 50, y: 50 } },
          { tableNumber: "T6", capacity: 4, position: { x: 50, y: 80 } },
          { tableNumber: "T7", capacity: 6, position: { x: 85, y: 20 } },
          { tableNumber: "T8", capacity: 6, position: { x: 85, y: 50 } },
          { tableNumber: "T9", capacity: 8, position: { x: 85, y: 80 } }
        ];

        for (const tbl of tables) {
          await Table.create({
            restaurant: restaurant._id,
            tableNumber: tbl.tableNumber,
            capacity: tbl.capacity,
            position: tbl.position
          });
        }
      }
      console.log('Database seeded successfully.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

// Seed when routes are initialized
seedDatabase();

// @desc    Get all restaurants with optional filters
// @route   GET /api/restaurants
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { cuisine, search } = req.query;
    let filter = {};

    if (cuisine) {
      filter.cuisine = cuisine;
    }

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const restaurants = await Restaurant.find(filter);
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get restaurant details and its tables
// @route   GET /api/restaurants/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const tables = await Table.find({ restaurant: req.params.id });
    res.json({ restaurant, tables });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a restaurant
// @route   POST /api/restaurants
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  const { name, description, cuisine, rating, image, address, phone, priceRange, slots } = req.body;
  try {
    const restaurant = await Restaurant.create({
      name, description, cuisine, rating, image, address, phone, priceRange, slots
    });
    res.status(201).json(restaurant);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Add a table to a restaurant
// @route   POST /api/restaurants/:id/tables
// @access  Private/Admin
router.post('/:id/tables', protect, admin, async (req, res) => {
  const { tableNumber, capacity, position } = req.body;
  try {
    const table = await Table.create({
      restaurant: req.params.id,
      tableNumber,
      capacity,
      position: position || { x: 50, y: 50 }
    });
    res.status(201).json(table);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Update a restaurant
// @route   PUT /api/restaurants/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Delete a restaurant
// @route   DELETE /api/restaurants/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    
    await Restaurant.deleteOne({ _id: req.params.id });
    await Table.deleteMany({ restaurant: req.params.id });
    
    res.json({ message: 'Restaurant and all associated tables removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
