const Alert = require('../models/Alert');

// @route   GET api/alerts
// @desc    Get all alerts
// @access  Private
exports.getAlerts = async (req, res) => {
    try {
        const userId = req.session.user ? req.session.user.id : null;

        let query = {};
        if (userId) {
            query = { hiddenBy: { $ne: userId } };
        }

        const alerts = await Alert.find(query).sort({ sentAt: -1 });

        // Add a 'read' property derived from readBy array
        // const userId = req.session.user ? req.session.user.id : null; // Already declared above

        const alertsWithStatus = alerts.map(alert => ({
            ...alert.toObject(),
            read: userId ? alert.readBy.includes(userId) : false
        }));

        res.json(alertsWithStatus);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   POST api/alerts
// @desc    Create an alert and broadcast it
// @access  Private/Admin
exports.createAlert = async (req, res) => {
    const { message, severity, affectedCrop, targetLocation } = req.body;

    try {
        const newAlert = new Alert({
            message,
            severity,
            affectedCrop,
            targetLocation,
            createdBy: req.session.user.id
        });

        const alert = await newAlert.save();

        // Broadcast alert via Socket.IO
        req.io.emit('newAlert', alert);

        res.json(alert);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   PUT api/alerts/read
// @desc    Mark all alerts as read for user
// @access  Private
exports.markAlertsRead = async (req, res) => {
    try {
        const userId = req.session.user.id;
        // Add user to readBy if not already there
        await Alert.updateMany(
            { readBy: { $ne: userId } },
            { $addToSet: { readBy: userId } }
        );
        res.json({ msg: 'Alerts marked as read' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   DELETE api/alerts/:id
// @desc    Delete an alert (Admin Only)
// @access  Private (Admin)
exports.deleteAlert = async (req, res) => {
    try {
        await Alert.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Alert removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   PUT api/alerts/:id/hide
// @desc    Hide alert from user dashboard
// @access  Private
exports.hideAlert = async (req, res) => {
    try {
        const userId = req.session.user.id;
        await Alert.findByIdAndUpdate(
            req.params.id,
            { $addToSet: { hiddenBy: userId } }
        );
        res.json({ msg: 'Alert hidden' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
