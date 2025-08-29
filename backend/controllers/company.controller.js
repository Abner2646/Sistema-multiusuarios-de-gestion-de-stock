
const {Company} = require('../models/index.js');

class CompanyController {

    async getCompanyByOwner(req, res) {
        try {
            const companies = await Company.getCompanyByOwner(req.user.userId);
            res.status(200).json(companies);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

   async addCompany(req, res) {
        try {
            const { name, active = true } = req.body;
            
            const companyData = {
                name,
                active,
                ownerId: req.user.userId
            };

            const newCompany = await Company.addCompany(companyData);
            
            const { User } = require('../models/index.js');
            const jwt = require('jsonwebtoken');
            const dotenv = require('dotenv');
            dotenv.config();
            
            await User.update(
                { companyId: newCompany.id },
                { where: { id: req.user.userId } }
            );
            
            const newTokenData = {
                userId: req.user.userId,
                username: req.user.username,
                role: req.user.role,
                permissions: req.user.permissions,
                companyId: newCompany.id,
                companyId: newCompany.id
            };
            
            const newToken = jwt.sign(
                newTokenData,
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );
            
            // Set the new token as an HTTP-Only cookie
            res.cookie('token', newToken, {
                httpOnly: true,      // Not accessible from client-side JavaScript
                secure: process.env.NODE_ENV === 'production', // HTTPS only in production
                sameSite: 'strict',  //CSRF Protection
                maxAge: 24 * 60 * 60 * 1000 // 24 hours in ms
            });
            
            res.status(201).json({
                message: 'Company created correctly',
                company: newCompany,
                token: newToken // We also send in JSON for testing in Postman
            });
            
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async generateInvitation(req, res) {
        try {
            // Only use the JWT userId to search for the owner's company
            const result = await Company.generateInvitation(req.user.userId);
            
            res.status(200).json({
                message: 'Invitation code generated successfully',
                invitationToken: result.invitationToken,
                company: {
                    id: result.companyId,
                    name: result.companyName
                }
            });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async postMessage(req, res) {
        try {
            const { message } = req.body;
            const result = await Company.postMessage(req.user.userId, message);
            
            res.status(200).json({
                message: 'Message posted successfully',
                messageId: result.messageId,
                company: {
                    id: result.companyId,
                    name: result.companyName
                },
                postedMessage: result.postedMessage
            });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    //Get messages:
    async getMessages(req, res) {
        try {
            const { companyId } = req.user;
            const result = await Company.getMessages(req.user.userId, companyId);
            
            res.status(200).json({
                message: 'Messages retrieved successfully',
                company: {
                    id: result.companyId,
                    name: result.companyName
                },
                messages: result.messages,
                totalMessages: result.messages.length
            });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async acceptInvitation(req, res) {
            try {
                const { invitationToken } = req.body;
                
                if (!invitationToken) {
                    return res.status(400).json({ message: 'Invitation token is required' });
                }
                
                const companyInfo = await Company.acceptInvitation(invitationToken);
                const { User } = require('../models/index.js');
                
                const [numUpdated] = await User.update(
                    { companyId: companyInfo.companyId },
                    { where: { id: req.user.userId } }
                );
                
                if (numUpdated === 0) {
                    return res.status(404).json({ message: 'User not found' });
                }
                
                const jwt = require('jsonwebtoken');
                const dotenv = require('dotenv');
                dotenv.config();
                
                const newTokenData = {
                    userId: req.user.userId,
                    username: req.user.username,
                    role: req.user.role,
                    permissions: req.user.permissions,
                    companyId: companyInfo.companyId
                };
                
                const newToken = jwt.sign(
                    newTokenData,
                    process.env.JWT_SECRET,
                    { expiresIn: '24h' }
                );
                
                // Update the cookie with the new token
                res.cookie('token', newToken, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: 'strict',
                    maxAge: 24 * 60 * 60 * 1000
                });
                
                res.status(200).json({
                    message: 'Invitation accepted successfully',
                    company: {
                        id: companyInfo.companyId,
                        name: companyInfo.companyName
                    },
                    token: newToken // We also send in JSON for testing in Postman
                });
                
            } catch (error) {
                res.status(400).json({ message: error.message });
            }
        }

    async leaveCompany(req, res) {
        try {
            const { User } = require('../models/index.js');
            
            // Verify that the user has a company assigned
            if (!req.user.companyId && !req.user.companyId) {
                return res.status(400).json({ message: 'The user does not belong to any company' });
            }
            
            // Update the user to remove the company
            const [numUpdated] = await User.update(
                { companyId: null },
                { where: { id: req.user.userId } }
            );
            
            if (numUpdated === 0) {
                return res.status(404).json({ message: 'User not found' });
            }
            
            const jwt = require('jsonwebtoken');
            const dotenv = require('dotenv');
            dotenv.config();
            
            // Create new token without company
            const newTokenData = {
                userId: req.user.userId,
                username: req.user.username,
                role: req.user.role,
                permissions: req.user.permissions,
                companyId: null
            };
            
            const newToken = jwt.sign(
                newTokenData,
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );
            
            // Update the cookie with the new token
            res.cookie('token', newToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 24 * 60 * 60 * 1000
            });
            
            res.status(200).json({
                message: 'Company properly abandoned',
                token: newToken //We also send in JSON for testing in Postman
            });
            
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

}

module.exports = new CompanyController();
