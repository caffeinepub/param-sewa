import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Nat64 "mo:core/Nat64";
import Time "mo:core/Time";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import UserApproval "user-approval/approval";
import Migration "migration";
import Bool "mo:core/Bool";

(with migration = Migration.run)
actor {
  // Types
  module Campaign {
    public type T = {
      id : CampaignId;
      owner : Principal;
      title : Text;
      description : Text;
      goalAmount : Nat64;
      totalDonations : Nat64;
      createdAt : Time.Time;
      organizationContact : ?CampaignContact;
    };

    public func compareByTitle(c1 : T, c2 : T) : Order.Order {
      Text.compare(c1.title, c2.title);
    };

    public func compareByGoal(c1 : T, c2 : T) : Order.Order {
      Nat64.compare(c1.goalAmount, c2.goalAmount);
    };

    public func compareByDonations(c1 : T, c2 : T) : Order.Order {
      Nat64.compare(c1.totalDonations, c2.totalDonations);
    };
  };

  type Campaign = Campaign.T;

  public type CampaignContact = {
    organizationName : Text;
    contactPerson : ?Text;
    email : ?Text;
    phone : ?Text;
    website : ?Text;
    postalAddress : ?Text;
  };

  type CampaignRequest = {
    title : Text;
    description : Text;
    goalAmount : Nat64;
    organizationContact : ?CampaignContact;
  };

  type UpdateCampaignRequest = {
    title : ?Text;
    description : ?Text;
    goalAmount : ?Nat64;
    organizationContact : ?CampaignContact;
  };

  type CampaignId = Nat64;

  type DonationRequest = {
    campaignId : CampaignId;
    amount : Nat64;
  };

  type Donation = {
    donor : Principal;
    campaignId : CampaignId;
    amount : Nat64;
    timestamp : Time.Time;
  };

  public type UserProfile = {
    name : Text;
  };

  public type VerificationStatus = {
    #pendingSubmission;
    #submitted;
    #approved;
    #rejected;
  };

  public type VerificationRequest = {
    firstName : Text;
    lastName : Text;
    dateOfBirth : Text;
    address : Text;
    aadhaarCardPhoto : ?Storage.ExternalBlob;
    panOrTinCardPhoto : ?Storage.ExternalBlob;
  };

  public type VerificationData = {
    request : VerificationRequest;
    status : VerificationStatus;
    submittedAt : Time.Time;
    reviewedAt : ?Time.Time;
    reviewer : ?Principal;
    notes : ?Text;
  };

  public type Grievance = {
    id : Nat64;
    campaignId : CampaignId;
    submitter : Principal;
    subject : Text;
    message : Text;
    timestamp : Time.Time;
  };

  public type GrievanceSubmission = {
    campaignId : CampaignId;
    subject : Text;
    message : Text;
  };

  public type UserInfo = {
    principal : Principal;
    profile : ?UserProfile;
    approvalStatus : UserApproval.ApprovalStatus;
    verificationStatus : VerificationStatus;
  };

  // States
  var campaignIdCounter = 0 : CampaignId;
  var grievanceIdCounter = 0 : Nat64;
  let campaigns = Map.empty<CampaignId, Campaign>();
  let donations = Map.empty<CampaignId, List.List<Donation>>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let verifications = Map.empty<Principal, VerificationData>();
  let grievances = Map.empty<CampaignId, List.List<Grievance>>();

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Storage
  include MixinStorage();

  // Approval
  let approvalState = UserApproval.initState(accessControlState);

  // Migration
  system func postupgrade() {
    var systemUser : Principal = Principal.fromText("aaaaa-aa");
    verifications.add(systemUser, {
      request = {
        firstName = "System";
        lastName = "User";
        dateOfBirth = "N/A";
        address = "N/A";
        aadhaarCardPhoto = null;
        panOrTinCardPhoto = null;
      };
      status = #approved;
      submittedAt = Time.now();
      reviewedAt = ?Time.now();
      reviewer = ?systemUser;
      notes = ?"System user - full access";
    });
    if (grievances.isEmpty()) {
      campaignIdCounter := 0;
    };
  };

  public query ({ caller }) func isCallerApproved() : async Bool {
    AccessControl.hasPermission(accessControlState, caller, #admin) or UserApproval.isApproved(approvalState, caller);
  };

  public shared ({ caller }) func requestApproval() : async () {
    UserApproval.requestApproval(approvalState, caller);
  };

  public shared ({ caller }) func setApproval(user : Principal, status : UserApproval.ApprovalStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.setApproval(approvalState, user, status);
  };

  public query ({ caller }) func listApprovals() : async [UserApproval.UserApprovalInfo] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.listApprovals(approvalState);
  };

  // User Profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Verification
  public shared ({ caller }) func submitVerification(request : VerificationRequest) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit verification");
    };

    if (request.aadhaarCardPhoto == null) {
      Runtime.trap("You must submit an Aadhaar card for verification.");
    };
    if (request.panOrTinCardPhoto == null) {
      Runtime.trap("You must submit a PAN or TIN card for verification.");
    };

    let verificationData = {
      request;
      status = #submitted;
      submittedAt = Time.now();
      reviewedAt = null;
      reviewer = null;
      notes = null;
    };

    verifications.add(caller, verificationData);
  };

  public shared ({ caller }) func approveVerification(user : Principal, notes : ?Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can approve verification");
    };
    updateVerificationStatus(user, #approved, ?caller, notes);
  };

  public shared ({ caller }) func rejectVerification(user : Principal, notes : ?Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can reject verification");
    };
    updateVerificationStatus(user, #rejected, ?caller, notes);
  };

  public shared ({ caller }) func setPending(user : Principal, notes : ?Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can set pending status");
    };
    updateVerificationStatus(user, #pendingSubmission, ?caller, notes);
  };

  public query ({ caller }) func getVerificationStatus(user : Principal) : async VerificationStatus {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own verification status");
    };
    switch (verifications.get(user)) {
      case (null) { #pendingSubmission };
      case (?data) { data.status };
    };
  };

  public query ({ caller }) func getVerificationData(user : Principal) : async ?VerificationData {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view verification data");
    };
    verifications.get(user);
  };

  public query ({ caller }) func isVerified(user : Principal) : async Bool {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only check your own verification status");
    };
    switch (verifications.get(user)) {
      case (null) { false };
      case (?data) {
        switch (data.status) {
          case (#approved) { true };
          case (_) { false };
        };
      };
    };
  };

  // Campaigns
  public shared ({ caller }) func createCampaign(request : CampaignRequest) : async Campaign {
    if (not isUserVerified(caller)) {
      Runtime.trap("Unauthorized: Only verified users can create campaigns");
    };

    let campaign : Campaign = {
      id = campaignIdCounter;
      owner = caller;
      title = request.title;
      description = request.description;
      goalAmount = request.goalAmount;
      totalDonations = 0;
      createdAt = Time.now();
      organizationContact = request.organizationContact;
    };
    campaigns.add(campaignIdCounter, campaign);
    donations.add(campaignIdCounter, List.empty<Donation>());
    grievances.add(campaignIdCounter, List.empty<Grievance>());
    campaignIdCounter += 1;
    campaign;
  };

  public shared ({ caller }) func updateCampaign(id : CampaignId, request : UpdateCampaignRequest) : async Campaign {
    let campaign = switch (campaigns.get(id)) {
      case (null) { Runtime.trap("Campaign not found") };
      case (?c) { c };
    };

    if (caller != campaign.owner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only the campaign owner or admins can update this campaign");
    };

    let updatedCampaign : Campaign = {
      campaign with
      title = switch (request.title) {
        case (null) { campaign.title };
        case (?t) { t };
      };
      description = switch (request.description) {
        case (null) { campaign.description };
        case (?d) { d };
      };
      goalAmount = switch (request.goalAmount) {
        case (null) { campaign.goalAmount };
        case (?g) { g };
      };
      organizationContact = request.organizationContact;
    };
    campaigns.add(id, updatedCampaign);
    updatedCampaign;
  };

  public shared ({ caller }) func donate(request : DonationRequest) : async () {
    if (not isUserVerified(caller)) {
      Runtime.trap("Unauthorized: Only verified users can donate");
    };

    let donation = {
      donor = caller;
      campaignId = request.campaignId;
      amount = request.amount;
      timestamp = Time.now();
    };

    switch (campaigns.get(request.campaignId)) {
      case (null) { Runtime.trap("Campaign not found") };
      case (?campaign) {
        let updatedCampaign = {
          campaign with totalDonations = campaign.totalDonations + request.amount;
        };
        campaigns.add(request.campaignId, updatedCampaign);

        switch (donations.get(request.campaignId)) {
          case (null) { Runtime.trap("Donations NULL after Campaign NOT NULL!") };
          case (?donationList) {
            donationList.add(donation);
          };
        };
      };
    };
  };

  public query ({ caller }) func getCampaign(campaignId : CampaignId) : async ?Campaign {
    campaigns.get(campaignId);
  };

  public query ({ caller }) func listAllCampaigns() : async [Campaign] {
    campaigns.values().toArray();
  };

  public query ({ caller }) func listDonations(campaignId : CampaignId) : async [Donation] {
    switch (donations.get(campaignId)) {
      case (null) { [] };
      case (?donationList) { donationList.toArray() };
    };
  };

  public query ({ caller }) func listMyCampaigns() : async [Campaign] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list their campaigns");
    };

    campaigns.values().toArray().filter(
      func(c) {
        c.owner == caller;
      }
    );
  };

  func getCampaignById(id : CampaignId) : Campaign {
    switch (campaigns.get(id)) {
      case (null) { Runtime.trap("Campaign not found") };
      case (?campaign) { campaign };
    };
  };

  // Grievances
  public shared ({ caller }) func submitGrievance(grievance : GrievanceSubmission) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: You must be logged in to submit grievances");
    };
    let campaign = getCampaignById(grievance.campaignId);

    let newGrievance : Grievance = {
      id = grievanceIdCounter;
      campaignId = grievance.campaignId;
      submitter = caller;
      subject = grievance.subject;
      message = grievance.message;
      timestamp = Time.now();
    };

    switch (grievances.get(grievance.campaignId)) {
      case (null) {
        let newList = List.fromArray<Grievance>([newGrievance]);
        grievances.add(grievance.campaignId, newList);
      };
      case (?existingGrievances) {
        existingGrievances.add(newGrievance);
      };
    };

    grievanceIdCounter += 1;
  };

  public query ({ caller }) func listCampaignGrievances(campaignId : CampaignId) : async [Grievance] {
    let campaign = getCampaignById(campaignId);

    if (caller != campaign.owner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only the campaign owner or admins can view grievances");
    };

    switch (grievances.get(campaignId)) {
      case (null) { [] };
      case (?grievanceList) { grievanceList.toArray() };
    };
  };

  // ADMIN Features
  public query ({ caller }) func getAllUserInfo() : async [UserInfo] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can access user info");
    };

    let approvalInfos = UserApproval.listApprovals(approvalState);

    approvalInfos.map(
      func(approvalInfo) {
        let profile = userProfiles.get(approvalInfo.principal);
        let verificationStatus = switch (verifications.get(approvalInfo.principal)) {
          case (null) { #pendingSubmission };
          case (?data) { data.status };
        };

        {
          principal = approvalInfo.principal;
          profile;
          approvalStatus = approvalInfo.status;
          verificationStatus;
        };
      }
    );
  };

  // Private Helpers
  func isUserVerified(user : Principal) : Bool {
    switch (verifications.get(user)) {
      case (null) { false };
      case (?data) {
        switch (data.status) {
          case (#approved) { true };
          case (_) { false };
        };
      };
    };
  };

  func updateVerificationStatus(user : Principal, status : VerificationStatus, reviewer : ?Principal, notes : ?Text) {
    switch (verifications.get(user)) {
      case (null) {
        Runtime.trap("No verification submission found for user");
      };
      case (?data) {
        let updatedData = {
          data with
          status;
          reviewedAt = ?Time.now();
          reviewer;
          notes;
        };
        verifications.add(user, updatedData);
      };
    };
  };
};
