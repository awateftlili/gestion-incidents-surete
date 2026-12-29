import * as actionService from '../services/corrective-action.service.js';

export const createCorrectiveAction = async (req, res, next) => {
  try {
    const action = await actionService.addCorrectiveAction(
      req.params.id,
      req.body,
      req.user
    );
    res.status(201).json({
      success: true,
      data: action,
    });
  } catch (err) {
    next(err);
  }
};

export const listCorrectiveActions = async (req, res, next) => {
  try {
    const actions = await actionService.getIncidentCorrectiveActions(
      req.params.id,
      req.user
    );
    res.status(200).json({
      success: true,
      data: actions,
    });
  } catch (err) {
    next(err);
  }
};

export const updateCorrectiveActionStatus = async (req, res, next) => {
  try {
    const action = await actionService.changeActionStatus(
      req.params.actionId,
      req.body
    );
    res.status(200).json({
      success: true,
      data: action,
    });
  } catch (err) {
    next(err);
  }
};
