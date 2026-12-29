
import * as incidentService from '../services/incident.service.js';

export const createIncident = async (req, res, next) => {
  try {
    const incident = await incidentService.createIncident(
      req.body,
      req.user
    );

    return res.status(201).json({
      success: true,
      message: 'Incident created successfully',
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

export const getMyIncidents = async (req, res, next) => {
  try {
    const incidents = await incidentService.getMyIncidents(req.user);

    return res.status(200).json({
      success: true,
      message: 'Your incidents retrieved successfully',
      data: incidents
    });
  } catch (error) {
    next(error);
  }
};

export const getIncidents = async (req, res, next) => {
  try {
    const incidents = await incidentService.getIncidents(req.user);

    return res.status(200).json({
      success: true,
      message: 'Incidents retrieved successfully',
      data: incidents
    });
  } catch (error) {
    next(error);
  }
};

// Get one incident by ID
export const getIncidentById = async (req, res, next) => {
  try {
    const incident = await incidentService.getIncidentById(
      req.params.id,
      req.user
    );

    return res.status(200).json({
      success: true,
      message: 'Incident retrieved successfully',
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

export const changeIncidentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const incident = await incidentService.changeIncidentStatus(
      req.params.id,
      status,
      req.user
    );

    return res.status(200).json({
      success: true,
      message: 'Incident status updated successfully',
      data: incident
    });
  } catch (error) {
    next(error);
  }
};
