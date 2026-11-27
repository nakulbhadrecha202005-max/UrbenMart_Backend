const Routes_helpcenter = require('express').Router();
const Validation_helpcenter = require('./Validation_helpcenter');
const { Controller_getHelpTopics, Controller_submitContactSupport } = require('./Controller_helpcenter');

Routes_helpcenter.get('/topics', Controller_getHelpTopics);
Routes_helpcenter.post('/contact_support', Validation_helpcenter, Controller_submitContactSupport);

module.exports = Routes_helpcenter;
