// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title VotingSystem
 * @dev A decentralized voting system that allows creating polls and voting on them
 */
contract VotingSystem is Ownable, ReentrancyGuard {
    uint256 private _pollIdCounter;
    
    enum PollCategory {
        GENERAL,
        TECHNOLOGY,
        POLITICS,
        ENTERTAINMENT,
        SPORTS,
        EDUCATION,
        BUSINESS,
        HEALTH,
        ENVIRONMENT,
        OTHER
    }
    
    struct Poll {
        uint256 id;
        string title;
        string description;
        string[] options;
        uint256[] votes;
        address creator;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        PollCategory category;
        string[] tags;
        bool isPrivate;
        mapping(address => bool) hasVoted;
        mapping(address => uint256) voterChoice;
        mapping(address => bool) allowedVoters; // For private polls
    }
    
    struct PollInfo {
        uint256 id;
        string title;
        string description;
        string[] options;
        uint256[] votes;
        address creator;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        uint256 totalVotes;
        PollCategory category;
        string[] tags;
        bool isPrivate;
    }
    
    mapping(uint256 => Poll) public polls;
    mapping(address => uint256[]) public userPolls;
    mapping(address => uint256[]) public userVotes;
    mapping(PollCategory => uint256[]) public pollsByCategory;
    mapping(string => uint256[]) public pollsByTag;
    
    event PollCreated(
        uint256 indexed pollId,
        address indexed creator,
        string title,
        uint256 startTime,
        uint256 endTime,
        PollCategory category,
        string[] tags
    );
    
    event VoteCast(
        uint256 indexed pollId,
        address indexed voter,
        uint256 optionIndex
    );
    
    event PollEnded(uint256 indexed pollId);
    
    event VoterAdded(uint256 indexed pollId, address indexed voter);
    event PollShared(uint256 indexed pollId, address indexed sharedBy);
    
    modifier pollExists(uint256 _pollId) {
        require(_pollId > 0 && _pollId <= _pollIdCounter, "Poll does not exist");
        _;
    }
    
    modifier pollActive(uint256 _pollId) {
        require(polls[_pollId].isActive, "Poll is not active");
        require(block.timestamp >= polls[_pollId].startTime, "Poll has not started yet");
        require(block.timestamp <= polls[_pollId].endTime, "Poll has ended");
        _;
    }
    
    modifier hasNotVoted(uint256 _pollId) {
        require(!polls[_pollId].hasVoted[msg.sender], "You have already voted");
        _;
    }
    
    constructor() Ownable(msg.sender) {}
    
    /**
     * @dev Create a new poll
     * @param _title The title of the poll
     * @param _description The description of the poll
     * @param _options Array of voting options
     * @param _durationInMinutes Duration of the poll in minutes
     * @param _category Category of the poll
     * @param _tags Array of tags for the poll
     * @param _isPrivate Whether the poll is private
     */
    function createPoll(
        string memory _title,
        string memory _description,
        string[] memory _options,
        uint256 _durationInMinutes,
        PollCategory _category,
        string[] memory _tags,
        bool _isPrivate
    ) external returns (uint256) {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(_options.length >= 2, "Must have at least 2 options");
        require(_options.length <= 10, "Cannot have more than 10 options");
        require(_durationInMinutes > 0, "Duration must be positive");
        require(_tags.length <= 5, "Cannot have more than 5 tags");
        
        _pollIdCounter++;
        uint256 pollId = _pollIdCounter;
        
        Poll storage newPoll = polls[pollId];
        newPoll.id = pollId;
        newPoll.title = _title;
        newPoll.description = _description;
        newPoll.options = _options;
        newPoll.votes = new uint256[](_options.length);
        newPoll.creator = msg.sender;
        newPoll.startTime = block.timestamp;
        newPoll.endTime = block.timestamp + (_durationInMinutes * 1 minutes);
        newPoll.isActive = true;
        newPoll.category = _category;
        newPoll.tags = _tags;
        newPoll.isPrivate = _isPrivate;
        
        // Add to category mapping
        pollsByCategory[_category].push(pollId);
        
        // Add to tag mappings
        for (uint256 i = 0; i < _tags.length; i++) {
            pollsByTag[_tags[i]].push(pollId);
        }
        
        userPolls[msg.sender].push(pollId);
        
        emit PollCreated(pollId, msg.sender, _title, newPoll.startTime, newPoll.endTime, _category, _tags);
        
        return pollId;
    }
    
    /**
     * @dev Vote on a poll
     * @param _pollId The ID of the poll
     * @param _optionIndex The index of the chosen option
     */
    function vote(uint256 _pollId, uint256 _optionIndex) 
        external 
        pollExists(_pollId) 
        pollActive(_pollId) 
        hasNotVoted(_pollId) 
        nonReentrant 
    {
        require(_optionIndex < polls[_pollId].options.length, "Invalid option index");
        
        // Check if poll is private and user is allowed
        if (polls[_pollId].isPrivate) {
            require(
                polls[_pollId].allowedVoters[msg.sender] || 
                polls[_pollId].creator == msg.sender,
                "Not authorized to vote on this private poll"
            );
        }
        
        polls[_pollId].hasVoted[msg.sender] = true;
        polls[_pollId].voterChoice[msg.sender] = _optionIndex;
        polls[_pollId].votes[_optionIndex]++;
        
        userVotes[msg.sender].push(_pollId);
        
        emit VoteCast(_pollId, msg.sender, _optionIndex);
    }
    
    /**
     * @dev End a poll (only creator or owner can call this)
     * @param _pollId The ID of the poll to end
     */
    function endPoll(uint256 _pollId) external pollExists(_pollId) {
        require(
            msg.sender == polls[_pollId].creator || msg.sender == owner(),
            "Only creator or owner can end poll"
        );
        require(polls[_pollId].isActive, "Poll is already ended");
        
        polls[_pollId].isActive = false;
        
        emit PollEnded(_pollId);
    }
    
    /**
     * @dev Get poll information
     * @param _pollId The ID of the poll
     */
    function getPoll(uint256 _pollId) external view pollExists(_pollId) returns (PollInfo memory) {
        Poll storage poll = polls[_pollId];
        
        // Check if poll is private and caller is authorized
        if (poll.isPrivate) {
            require(
                poll.allowedVoters[msg.sender] || 
                poll.creator == msg.sender ||
                msg.sender == owner(),
                "Not authorized to view this private poll"
            );
        }
        
        uint256 totalVotes = 0;
        for (uint256 i = 0; i < poll.votes.length; i++) {
            totalVotes += poll.votes[i];
        }
        
        return PollInfo({
            id: poll.id,
            title: poll.title,
            description: poll.description,
            options: poll.options,
            votes: poll.votes,
            creator: poll.creator,
            startTime: poll.startTime,
            endTime: poll.endTime,
            isActive: poll.isActive,
            totalVotes: totalVotes,
            category: poll.category,
            tags: poll.tags,
            isPrivate: poll.isPrivate
        });
    }
    
    /**
     * @dev Check if user has voted on a poll
     * @param _pollId The ID of the poll
     * @param _user The address of the user
     */
    function hasUserVoted(uint256 _pollId, address _user) external view pollExists(_pollId) returns (bool) {
        return polls[_pollId].hasVoted[_user];
    }
    
    /**
     * @dev Get user's vote choice for a poll
     * @param _pollId The ID of the poll
     * @param _user The address of the user
     */
    function getUserVoteChoice(uint256 _pollId, address _user) external view pollExists(_pollId) returns (uint256) {
        require(polls[_pollId].hasVoted[_user], "User has not voted");
        return polls[_pollId].voterChoice[_user];
    }
    
    /**
     * @dev Get all polls created by a user
     * @param _user The address of the user
     */
    function getUserPolls(address _user) external view returns (uint256[] memory) {
        return userPolls[_user];
    }
    
    /**
     * @dev Get all polls a user has voted on
     * @param _user The address of the user
     */
    function getUserVotes(address _user) external view returns (uint256[] memory) {
        return userVotes[_user];
    }
    
    /**
     * @dev Get total number of polls
     */
    function getTotalPolls() external view returns (uint256) {
        return _pollIdCounter;
    }
    
    /**
     * @dev Get all active polls
     */
    function getActivePolls() external view returns (uint256[] memory) {
        uint256 totalPolls = _pollIdCounter;
        uint256[] memory tempActivePolls = new uint256[](totalPolls);
        uint256 activePollCount = 0;
        
        for (uint256 i = 1; i <= totalPolls; i++) {
            if (polls[i].isActive && block.timestamp <= polls[i].endTime && !polls[i].isPrivate) {
                tempActivePolls[activePollCount] = i;
                activePollCount++;
            }
        }
        
        uint256[] memory activePolls = new uint256[](activePollCount);
        for (uint256 i = 0; i < activePollCount; i++) {
            activePolls[i] = tempActivePolls[i];
        }
        
        return activePolls;
    }
    
    /**
     * @dev Add voter to private poll (only creator can call)
     * @param _pollId The ID of the poll
     * @param _voter The address of the voter to add
     */
    function addVoterToPrivatePoll(uint256 _pollId, address _voter) external pollExists(_pollId) {
        require(msg.sender == polls[_pollId].creator, "Only creator can add voters");
        require(polls[_pollId].isPrivate, "Poll is not private");
        
        polls[_pollId].allowedVoters[_voter] = true;
        emit VoterAdded(_pollId, _voter);
    }
    
    /**
     * @dev Share poll (emit event for tracking)
     * @param _pollId The ID of the poll to share
     */
    function sharePoll(uint256 _pollId) external pollExists(_pollId) {
        require(!polls[_pollId].isPrivate, "Cannot share private polls");
        emit PollShared(_pollId, msg.sender);
    }
    
    /**
     * @dev Get polls by category
     * @param _category The category to filter by
     */
    function getPollsByCategory(PollCategory _category) external view returns (uint256[] memory) {
        uint256[] memory categoryPolls = pollsByCategory[_category];
        uint256[] memory tempPublicPolls = new uint256[](categoryPolls.length);
        uint256 publicPollCount = 0;
        
        for (uint256 i = 0; i < categoryPolls.length; i++) {
            if (!polls[categoryPolls[i]].isPrivate) {
                tempPublicPolls[publicPollCount] = categoryPolls[i];
                publicPollCount++;
            }
        }
        
        uint256[] memory publicPolls = new uint256[](publicPollCount);
        for (uint256 i = 0; i < publicPollCount; i++) {
            publicPolls[i] = tempPublicPolls[i];
        }
        
        return publicPolls;
    }
    
    /**
     * @dev Get polls by tag
     * @param _tag The tag to filter by
     */
    function getPollsByTag(string memory _tag) external view returns (uint256[] memory) {
        uint256[] memory tagPolls = pollsByTag[_tag];
        uint256[] memory tempPublicPolls = new uint256[](tagPolls.length);
        uint256 publicPollCount = 0;
        
        for (uint256 i = 0; i < tagPolls.length; i++) {
            if (!polls[tagPolls[i]].isPrivate) {
                tempPublicPolls[publicPollCount] = tagPolls[i];
                publicPollCount++;
            }
        }
        
        uint256[] memory publicPolls = new uint256[](publicPollCount);
        for (uint256 i = 0; i < publicPollCount; i++) {
            publicPolls[i] = tempPublicPolls[i];
        }
        
        return publicPolls;
    }
    
    /**
     * @dev Get user's voting history with poll details
     * @param _user The address of the user
     */
    function getUserVotingHistory(address _user) external view returns (uint256[] memory pollIds, uint256[] memory choices) {
        uint256[] memory userVotesList = userVotes[_user];
        uint256[] memory validPolls = new uint256[](userVotesList.length);
        uint256[] memory validChoices = new uint256[](userVotesList.length);
        uint256 validCount = 0;
        
        for (uint256 i = 0; i < userVotesList.length; i++) {
            uint256 pollId = userVotesList[i];
            if (!polls[pollId].isPrivate || 
                polls[pollId].allowedVoters[msg.sender] || 
                polls[pollId].creator == msg.sender ||
                msg.sender == owner()) {
                validPolls[validCount] = pollId;
                validChoices[validCount] = polls[pollId].voterChoice[_user];
                validCount++;
            }
        }
        
        pollIds = new uint256[](validCount);
        choices = new uint256[](validCount);
        for (uint256 i = 0; i < validCount; i++) {
            pollIds[i] = validPolls[i];
            choices[i] = validChoices[i];
        }
        
        return (pollIds, choices);
    }
    
    /**
     * @dev Check if user is authorized to view a private poll
     * @param _pollId The ID of the poll
     * @param _user The address of the user
     */
    function isAuthorizedForPrivatePoll(uint256 _pollId, address _user) external view pollExists(_pollId) returns (bool) {
        if (!polls[_pollId].isPrivate) {
            return true;
        }
        return polls[_pollId].allowedVoters[_user] || polls[_pollId].creator == _user;
    }
}