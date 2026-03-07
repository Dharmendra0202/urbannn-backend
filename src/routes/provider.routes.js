const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');
const { authenticate } = require('../middleware/auth.middleware');

// Get all providers
router.get('/', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('service_providers')
      .select('*')
      .order('rating', { ascending: false });

    if (error) throw error;

    res.json({ providers: data });
  } catch (error) {
    console.error('Error fetching providers:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get available providers by service type
router.get('/available/:serviceType', authenticate, async (req, res) => {
  try {
    const { serviceType } = req.params;

    const { data, error } = await supabase
      .from('service_providers')
      .select('*')
      .eq('is_available', true)
      .contains('skills', [serviceType])
      .order('rating', { ascending: false });

    if (error) throw error;

    res.json({ providers: data });
  } catch (error) {
    console.error('Error fetching available providers:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get provider by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('service_providers')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    res.json({ provider: data });
  } catch (error) {
    console.error('Error fetching provider:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create new provider
router.post('/', authenticate, async (req, res) => {
  try {
    const { name, phone, email, skills, rating } = req.body;

    const { data, error } = await supabase
      .from('service_providers')
      .insert([
        {
          name,
          phone,
          email,
          skills,
          rating: rating || 4.5,
          is_available: true,
          total_jobs: 0,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ provider: data });
  } catch (error) {
    console.error('Error creating provider:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update provider
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const { data, error } = await supabase
      .from('service_providers')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({ provider: data });
  } catch (error) {
    console.error('Error updating provider:', error);
    res.status(500).json({ error: error.message });
  }
});

// Toggle provider availability
router.patch('/:id/availability', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { is_available } = req.body;

    const { data, error } = await supabase
      .from('service_providers')
      .update({ is_available })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({ provider: data });
  } catch (error) {
    console.error('Error toggling availability:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete provider
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('service_providers')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Provider deleted successfully' });
  } catch (error) {
    console.error('Error deleting provider:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
