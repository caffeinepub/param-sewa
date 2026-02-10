import Map "mo:core/Map";
import List "mo:core/List";
import Nat64 "mo:core/Nat64";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import UserApproval "user-approval/approval";

module {
  // Campaign
  type Campaign = {
    id : Nat64;
    owner : Principal;
    title : Text;
    description : Text;
    goalAmount : Nat64;
    totalDonations : Nat64;
    createdAt : Time.Time;
    organizationContact : ?CampaignContact;
  };

  type CampaignContact = {
    organizationName : Text;
    contactPerson : ?Text;
    email : ?Text;
    phone : ?Text;
    website : ?Text;
    postalAddress : ?Text;
  };

  type Donation = {
    donor : Principal;
    campaignId : Nat64;
    amount : Nat64;
    timestamp : Time.Time;
  };

  type UserProfile = {
    name : Text;
  };

  type VerificationStatus = {
    #pendingSubmission;
    #submitted;
    #approved;
    #rejected;
  };

  type VerificationRequest = {
    firstName : Text;
    lastName : Text;
    dateOfBirth : Text;
    address : Text;
    aadhaarCardPhoto : ?Storage.ExternalBlob;
    panOrTinCardPhoto : ?Storage.ExternalBlob;
  };

  type VerificationData = {
    request : VerificationRequest;
    status : VerificationStatus;
    submittedAt : Time.Time;
    reviewedAt : ?Time.Time;
    reviewer : ?Principal;
    notes : ?Text;
  };

  type Grievance = {
    id : Nat64;
    campaignId : Nat64;
    submitter : Principal;
    subject : Text;
    message : Text;
    timestamp : Time.Time;
  };

  type OldActor = {
    campaignIdCounter : Nat64;
    grievanceIdCounter : Nat64;
    campaigns : Map.Map<Nat64, Campaign>;
    donations : Map.Map<Nat64, List.List<Donation>>;
    userProfiles : Map.Map<Principal, UserProfile>;
    verifications : Map.Map<Principal, VerificationData>;
    grievances : Map.Map<Nat64, List.List<Grievance>>;
    accessControlState : AccessControl.AccessControlState;
    approvalState : UserApproval.UserApprovalState;
  };

  type NewActor = OldActor;

  public func run(old : OldActor) : NewActor {
    old;
  };
};
