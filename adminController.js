const { validationResult } = require('express-validator');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Campaign = require('../models/Campaign');
const Service = require('../models/Service');
const Notification = require('../models/Notification');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalAppointments,
      totalCampaigns,
      totalServices,
      recentAppointments,
      activeCampaigns,
      userStats,
      appointmentStats
    ] = await Promise.all([
      User.countDocuments(),
      Appointment.countDocuments(),
      Campaign.countDocuments(),
      Service.countDocuments(),
      Appointment.find()
        .populate('user', 'firstName lastName')
        .populate('service', 'name')
        .sort({ createdAt: -1 })
        .limit(5),
      Campaign.find({ status: 'active' })
        .populate('organizer', 'firstName lastName')
        .sort({ startDate: 1 })
        .limit(5),
      User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 }
          }
        }
      ]),
      Appointment.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const stats = {
      totalUsers,
      totalAppointments,
      totalCampaigns,
      totalServices,
      recentAppointments,
      activeCampaigns,
      userStats,
      appointmentStats
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res) => {
  try {
    const { role, isActive, search } = req.query;
    
    let filter = {};
    
    if (role) {
      filter.role = role;
    }
    
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }
    
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// @desc    Update user status
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User status updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// @desc    Get all appointments
// @route   GET /api/admin/appointments
// @access  Private (Admin)
const getAllAppointments = async (req, res) => {
  try {
    const { status, service, date, user } = req.query;
    
    let filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    if (service) {
      filter.service = service;
    }
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      filter.scheduledDate = { $gte: startDate, $lt: endDate };
    }
    
    if (user) {
      filter.user = user;
    }

    const appointments = await Appointment.find(filter)
      .populate('user', 'firstName lastName email phone')
      .populate('service', 'name description category duration provider')
      .sort({ scheduledDate: 1 });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    console.error('Get all appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// @desc    Get all campaigns
// @route   GET /api/admin/campaigns
// @access  Private (Admin)
const getAllCampaigns = async (req, res) => {
  try {
    const { status, type } = req.query;
    
    let filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    if (type) {
      filter.type = type;
    }

    const campaigns = await Campaign.find(filter)
      .populate('organizer', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: campaigns.length,
      data: campaigns
    });
  } catch (error) {
    console.error('Get all campaigns error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// @desc    Get all notifications
// @route   GET /api/admin/notifications
// @access  Private (Admin)
const getAllNotifications = async (req, res) => {
  try {
    const { type, status, priority } = req.query;
    
    let filter = {};
    
    if (type) {
      filter.type = type;
    }
    
    if (status) {
      filter.status = status;
    }
    
    if (priority) {
      filter.priority = priority;
    }

    const notifications = await Notification.find(filter)
      .populate('createdBy', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    console.error('Get all notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// @desc    Get analytics data
// @route   GET /api/admin/analytics
// @access  Private (Admin)
const getAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [
      appointmentTrends,
      userRegistrations,
      campaignParticipation,
      servicePopularity
    ] = await Promise.all([
      Appointment.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              day: { $dayOfMonth: '$createdAt' }
            },
            count: { $sum: 1 }
          }
        },
        {
          $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
        }
      ]),
      User.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              day: { $dayOfMonth: '$createdAt' }
            },
            count: { $sum: 1 }
          }
        },
        {
          $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
        }
      ]),
      Campaign.aggregate([
        {
          $unwind: '$participants'
        },
        {
          $group: {
            _id: '$type',
            totalParticipants: { $sum: 1 },
            uniqueUsers: { $addToSet: '$participants.user' }
          }
        },
        {
          $project: {
            _id: 1,
            totalParticipants: 1,
            uniqueUsers: { $size: '$uniqueUsers' }
          }
        }
      ]),
      Appointment.aggregate([
        {
          $lookup: {
            from: 'services',
            localField: 'service',
            foreignField: '_id',
            as: 'serviceInfo'
          }
        },
        {
          $unwind: '$serviceInfo'
        },
        {
          $group: {
            _id: '$serviceInfo.category',
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        }
      ])
    ]);

    const analytics = {
      appointmentTrends,
      userRegistrations,
      campaignParticipation,
      servicePopularity,
      period: days
    };

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
  getAllAppointments,
  getAllCampaigns,
  getAllNotifications,
  getAnalytics
};
