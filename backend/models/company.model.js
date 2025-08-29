const initCompany = require('./entities/company.entity');

function createCompanyModel(sequelize) {
  const Company = initCompany(sequelize);

  // Get all companies by owner
  Company.getCompanyByOwner = async (ownerId) => {
    // Validate that idOwner exists
    if (!ownerId) {
      throw new Error('ownerId is required');
    }

    return await Company.findAll({
      where: {
        active: true,
        ownerId: ownerId
      },
      order: [['name', 'ASC']]
    });
  };

  // add a new company
  Company.addCompany = async (companyData) => {
    // Validate that the required data is present
    if (!companyData.name) {
      throw new Error('Name and Active are required');
    }

    return await Company.create(companyData);
  };

  // generate invitation code
  Company.generateInvitation = async (userId) => {
    // Find the company where the authenticated user is the owner
    const company = await Company.findOne({
      where: {
        ownerId: userId,  // Compare the entity's ownerId with the JWT's userId
        active: true
      }
    });

    if (!company) {
      throw new Error('You do not have a registered company or you do not have permission to generate invitations');
    }

    // Generate 6-digit invitation code
    const invitationToken = Math.floor(100000 + Math.random() * 900000);

    // Update the company with the new token
    await Company.update(
      { invitationToken },
      {
        where: {
          id: company.id,
          ownerId: userId
        }
      }
    );

    return {
      invitationToken,
      companyId: company.id,
      companyName: company.name
    };
  };

  // Accept invitation
  Company.acceptInvitation = async (invitationToken) => {
    if (!invitationToken) {
      throw new Error('Invitation token is required');
    }

    // Search for the company by the invitation token
    const company = await Company.findOne({
      where: {
        invitationToken: invitationToken,
        active: true
      }
    });

    if (!company) {
      throw new Error('Invalid or expired invitation token');
    }

    return {
      companyId: company.id,
      companyName: company.name,
      ownerId: company.ownerId
    };
  };

  // POST messages
  Company.postMessage = async (userId, messageContent) => {
      // Import User into the function to avoid timing issues
      const { User } = require('../models');
      
      // Search for author user information
      const author = await User.findByPk(userId, {
          attributes: ['id', 'email', 'username', 'companyId']
      });

      if (!author.companyId) {
          throw new Error('User is not associated with any company');
      }

      // Search for the user's company
      const company = await Company.findOne({
          where: {
              id: author.companyId,
              active: true
          }
      });

      if (!company) {
          throw new Error('Company not found or inactive');
      }

      // Create the new message
      const newMessage = {
          id: Date.now().toString(),
          content: messageContent,
          author: {
              id: author.id,
              email: author.email,
              username: author.username
          },
          createdAt: new Date(),
          updatedAt: new Date()
      };

      // Get current messages or initialize empty array
      let currentMessages = company.messages || [];
      
      // If messages is stored as a JSON string, parse it
      if (typeof currentMessages === 'string') {
          try {
              currentMessages = JSON.parse(currentMessages);
          } catch (error) {
              currentMessages = [];
          }
      }

      // Add new message to top (most recent messages first)
      currentMessages.unshift(newMessage);

      // Optional: Limit the number of messages (e.g., maximum 100)
      if (currentMessages.length > 100) {
          currentMessages = currentMessages.slice(0, 100);
      }

      // Update the company with new messages
      await company.update({
          messages: JSON.stringify(currentMessages),
          updatedAt: new Date()
      });

      return {
          messageId: newMessage.id,
          companyId: company.id,
          companyName: company.name,
          postedMessage: newMessage
      };
  };

  //GET messages:
  Company.getMessages = async (userId, companyId) => {
      const { User } = require('../models');
      // Verify that the user belongs to the company
      const user = await User.findByPk(userId, {
          attributes: ['id', 'companyId']
      });

      if (!user) {
          throw new Error('User not found');
      }

      if (user.companyId !== companyId) {
          throw new Error('User does not belong to this company');
      }

      const company = await Company.findOne({
          where: {
              id: companyId,
              active: true
          }
      });

      if (!company) {
          throw new Error('Company not found or inactive');
      }

      let messages = company.messages || [];
      
      if (typeof messages === 'string') {
          try {
              messages = JSON.parse(messages);
          } catch (error) {
              messages = [];
          }
      }

      // Optional: Enrich messages with updated author information
      // (useful if user data can change)
      const enrichedMessages = await Promise.all(messages.map(async (message) => {
          if (message.author && message.author.id) {
              const currentAuthor = await User.findByPk(message.author.id, {
                  attributes: ['id', 'email', 'username']
              });
              if (currentAuthor) {
                  return {
                      ...message,
                      author: {
                          id: currentAuthor.id,
                          email: currentAuthor.email,
                          username: currentAuthor.username
                      }
                  };
              }
          }
          return message;
      }));

      return {
          companyId: company.id,
          companyName: company.name,
          messages: enrichedMessages
      };
  };

    return Company;
  }

module.exports = createCompanyModel;