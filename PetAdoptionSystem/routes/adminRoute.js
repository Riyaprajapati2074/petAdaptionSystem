const Pet = require("../models/pet")
const Donation = require("../models/donation");
const Feedback = require("../models/feedback");
const { User } = require("../models/user");

const { Router } = require("express");
const Fuse = require('fuse.js');
const { render } = require("ejs");
const router = Router();
const Comment = require("../models/comment");
const PDFDocument = require('pdfkit');

router.get("/dashboard", async (req,res) => 
{
    try {
    // Fetch total counts from database
    const totalPets = await Pet.countDocuments();
    const totalUsers = await User.countDocuments();
    const donations = await Donation.find();
    const latestPets = await Pet.find().sort({ createdAt: -1 }).limit(5);

    let totalDonations = 0;
    donations.forEach(donation => {
        totalDonations += donation.amount;
    });
    // Render dashboard template with counts
    res.render('adminDashboard', { totalPets, totalUsers, totalDonations, latestPets,currentPage: 'Dashboard' });
} catch (err) {
    console.error('Error fetching counts:', err);
    res.status(500).send('Internal Server Error');
}
})

router.get("/pets", async (req, res) => {
    try {
        // Fetch all pets from the database
         const pets = await Pet.find().populate('createdBy');
        // Render the pet management page with the fetched pets
        res.render('petManagement', {pets, index: 0, currentPage: 'Pet Management'});
    } catch (err) {
        console.error('Error fetching pets:', err);
        res.status(500).send('Internal Server Error');
    }
});
router.get('/pet/:id/update', async (req, res) => {
    const petId = req.params.id;

    try {
        // Find the pet by ID
        const pet = await Pet.findById(petId);
        if (!pet) {
            return res.status(404).send('Pet not found');
        }

        // Render the update form with the pet data
        res.render('updatePet', { pet, currentPage: 'Update Pet'});
    } catch (error) {
        console.error('Error finding pet for update:', error);
        res.status(500).send('Internal Server Error');
    }
});

router.get("/pets/search", async (req, res) => {
    try {
        const searchQuery = req.query.search;
        const pets = await Pet.find().populate('createdBy');

        // Define options for fuzzy search
        const options = {
            keys: ['petName', 'petType', 'petAddress',], // Properties to search in
            includeScore: true,
            threshold: 0.4, // Adjust threshold as needed
            ignoreLocation: true,
            distance: 100,
            minMatchCharLength: 1,
        };
         const fuse = new Fuse(pets, options);
        const searchResults = fuse.search(searchQuery);
        const filteredPets = searchResults.map(result => result.item);
        res.render('petManagement', { pets: filteredPets, index: 0 ,  currentPage: 'Search Result' });
    } catch (err) {
        console.error('Error searching pets:', err);
        res.status(500).send('Internal Server Error');
    }
});

router.get('/users', async (req, res) => {
    try {
        // Fetch all users from the database
        const users = await User.find();
        
        // Fetch activity logs
        res.render('userManagement', { users, currentPage: 'User Management' });
    } catch (err) {
        console.error('Error fetching users:', err);
        res.status(500).send('Internal Server Error');
    }
});

router.get("/user/:id/view", async (req, res) => {
    try {
        // Fetch user details by ID
        const userId = req.params.id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).send('User not found');
        }
        const pets = await Pet.find({ createdBy: userId });
        res.render('viewUser', { user, pets , currentPage: 'View User'});
    } catch (err) {
        console.error('Error fetching user details:', err);
        res.status(500).send('Internal Server Error');
    }
});

// Route for searching users
router.get('/users/search', async (req, res) => {
    try {
        const searchQuery = req.query.search;
        const users = await User.find();
        const options = {
            keys: ['fullName', 'email', 'role', 'address'], // Properties to search in
            includeScore: true,
            threshold: 0.4, // Adjust threshold as needed
            ignoreLocation: true,
            distance: 100,
            minMatchCharLength: 1,
        };
        const fuse = new Fuse(users, options);
        const searchResults = fuse.search(searchQuery);
        const filteredUsers = searchResults.map(result => result.item);
        res.render('userManagement', { users: filteredUsers, currentPage: 'Search Result' });
    } catch (err) {
        console.error('Error searching users:', err);
        res.status(500).send('Internal Server Error');
    }
});

// Route to handle donation search
router.get('/donations/search', async (req, res) => {
    try {
        const searchQuery = req.query.search;
        if (!searchQuery) {
            return res.status(400).send('Please provide a search query');
        }
        const donations = await Donation.find({
            $or: [
                { name: { $regex: new RegExp(searchQuery, 'i') } }, // Case-insensitive name search
                { email: { $regex: new RegExp(searchQuery, 'i') } }, // Case-insensitive email search
                { amount: !isNaN(searchQuery) ? parseFloat(searchQuery) : null },
            ].filter(condition => condition !== null) // Filter out null conditions
        });

        res.render('donation', { donations, currentPage: 'Search Result' });
    } catch (err) {
        console.error('Error searching donations:', err);
        res.status(500).send('Internal Server Error');
    }
});

router.get('/donations', async (req, res) => {
    try {
        // Fetch all donations from the database
        const donations = await Donation.find();
          // Render the donation management page with the fetched donations
        res.render('donation', { donations, currentPage: 'Donation Management'});
    } catch (err) {
        console.error('Error fetching donations:', err);
        res.status(500).send('Internal Server Error');
    }
});
// Route to render the update user page
router.get('/user/:id/update', async (req, res) => {
    const userId = req.params.id;
    try {
        // Find the user by ID
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).send('User not found');
        }
        res.render('updateUser', { user, currentPage: 'Update User'});
    } catch (error) {
        console.error('Error finding user for update:', error);
        res.status(500).send('Internal Server Error');
    }
});
router.get('/donation/:id/update', async (req, res) => {
    const donationId = req.params.id;
    try {
        const donation = await Donation.findById(donationId);
        if (!donation) {
            return res.status(404).send('Donation not found');
        }
        res.render('updateDonation', { donation, currentPage: 'Donatin Update'  });
    } catch (error) {
        console.error('Error finding donation for update:', error);
        res.status(500).send('Internal Server Error');
    }
});
router.get('/feedback', async (req, res) => {
    try {
        // Fetch all feedbacks from the database
        const feedbacks = await Feedback.find();

        // Render the feedback management page with the fetched feedbacks
        res.render('feedbackManagement', { feedbacks, currentPage: 'Feedback Management' });
    } catch (error) {
        console.error('Error fetching feedbacks:', error);
        res.status(500).send('Internal Server Error');
    }
});
router.post('/pet/:id/delete', async (req, res) => {
    const petId = req.params.id;
    try {
        // Find the pet by ID and delete it
        await Pet.findByIdAndDelete(petId);
        res.redirect('/admin/pets');
    } catch (error) {
        console.error('Error deleting pet:', error);
        res.status(500).send('Internal Server Error');
    }
});
// POST route for updating a specific pet
router.post('/pet/:id/update', async (req, res) => {
    const petId = req.params.id;
    const updatedPetData = req.body;

    try {
        // Find the pet by ID and update it with the new data
        await Pet.findByIdAndUpdate(petId, updatedPetData);
        res.redirect('/admin/pets');
    } catch (error) {
        console.error('Error updating pet:', error);
        res.status(500).send('Internal Server Error');
    }
});
// Route to handle updating user information
router.post('/user/:id/update', async (req, res) => {
    const userId = req.params.id;
    const updatedUserData = req.body;
    try {
        await User.findByIdAndUpdate(userId, updatedUserData);
        res.redirect('/admin/users');
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).send('Internal Server Error');
    }
});

// Route to delete a user
router.post('/user/:id/delete', async (req, res) => {
    const userId = req.params.id;
    try {
        await User.findByIdAndDelete(userId);
        res.redirect('/admin/users');
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).send('Internal Server Error');
    }
});
router.post('/feedback/:id/delete', async (req, res) => {
    const feedbackId = req.params.id;

    try {
        // Find the feedback by ID and delete it
        await Feedback.findByIdAndDelete(feedbackId);
        res.redirect('/admin/feedback');
    } catch (error) {
        console.error('Error deleting feedback:', error);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/:petId/comment/:commentId/delete', async (req, res) => {
    const { petId, commentId } = req.params;
    try {
        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).send('Comment not found');
        }
        if (comment.petId.toString() !== petId) { // Corrected field name
            return res.status(403).send('Unauthorized');
        }
        await comment.remove();
        res.redirect(`/pet/${petId}`);
    } catch (error) {
        console.error('Error deleting comment:', error);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/donation/:id/update', async (req, res) => {
    const donationId = req.params.id;
    const updatedDonationData = req.body;
    try {
        await Donation.findByIdAndUpdate(donationId, updatedDonationData);
        res.redirect('/admin/donations');
    } catch (error) {
        console.error('Error updating donation:', error);
        res.status(500).send('Internal Server Error');
    }
});

router.post('/donation/:id/delete', async (req, res) => {
    const donationId = req.params.id;

    try {
        // Find the donation by ID and delete it
        await Donation.findByIdAndDelete(donationId);
        res.redirect('/admin/donations');
    } catch (error) {
        console.error('Error deleting donation:', error);
        res.status(500).send('Internal Server Error');
    }
});

router.get('/reports/generate', async (req, res) => {
    try {
        // Fetch data from the database
        const users = await User.find();
        const pets = await Pet.find().populate('createdBy');
        const donations = await Donation.find();
        const feedbacks = await Feedback.find();

        // Create a new PDF document
        const doc = new PDFDocument();

        // Set response headers to force download
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');

        // Pipe the PDF document to the response
        doc.pipe(res);

        // Generate report content for users
        doc.fontSize(20).text('User Report', { align: 'center' });
        doc.moveDown();
        users.forEach((user, index) => {
            doc.text(`User ${index + 1}:`);
            doc.text(`- Name: ${user.fullName}`);
            doc.text(`- Email: ${user.email}`);
            doc.text(`- Created At: ${user.createdAt}`);
            doc.moveDown();
        });

        // Generate report content for pets
        doc.addPage().fontSize(20).text('Pet Report', { align: 'center' });
        doc.moveDown();
        pets.forEach((pet, index) => {
            doc.text(`Pet ${index + 1}:`);
            doc.text(`- Name: ${pet.petName}`);
            doc.text(`- Type: ${pet.petType}`);
            doc.text(`- Age: ${pet.age}`);
            doc.text(`- Contact Details: ${pet.contactDetails}`);
            doc.text(`- Adoption Status: ${pet.adoptionStatus}`);
            doc.text(`- Medical History: ${pet.medicalHistory}`);
            doc.text(`- Created At: ${pet.createdAt}`);
            doc.text(`- Created By: ${pet.createdBy.fullName}`); // Access the fullName of the createdBy user
            doc.moveDown();
        });

        // Generate report content for donations
        doc.addPage().fontSize(20).text('Donation Report', { align: 'center' });
        doc.moveDown();
        donations.forEach((donation, index) => {
            doc.text(`Donation ${index + 1}:`);
            doc.text(`- Name: ${donation.name}`);
            doc.text(`- Email: ${donation.email}`);
            doc.text(`- Amount: ${donation.amount}`);
            doc.moveDown();
        });

        // Generate report content for feedback
        doc.addPage().fontSize(20).text('Feedback Report', { align: 'center' });
        doc.moveDown();
        feedbacks.forEach((feedback, index) => {
            doc.text(`Feedback ${index + 1}:`);
            doc.text(`- Name: ${feedback.name}`);
            doc.text(`- Email: ${feedback.email}`);
            doc.text(`- Message: ${feedback.message}`);
            doc.text(`- Created At: ${feedback.createdAt}`);
            doc.moveDown();
        });

        // End the document
        doc.end();
    } catch (error) {
        console.error('Error generating report:', error);
        res.status(500).send('Internal Server Error');
    }
});

module.exports = router;