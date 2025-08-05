import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const UserProfile = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await axios.get(`/users/${id}`);
        setUser(response.data);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, [id]);

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">
        {user.firstName} {user.lastName}
      </h1>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h2 className="text-lg font-medium mb-2">Personal Details</h2>
          <p>Employee ID: {user.empId}</p>
          <p>Username: {user.username}</p>
          <p>Email: {user.email}</p>
          <p>Date of Birth: {user.dob}</p>
          <p>Date of Joining: {user.doj}</p>
        </div>
        <div>
          <h2 className="text-lg font-medium mb-2">Professional Details</h2>
          <p>Designation: {user.designation}</p>
          <p>Total Experience: {user.totalExperience} years</p>
          <p>Office Address: {user.officeAddress}</p>
          <p>Department: {user.Department.name}</p>
          <p>Role: {user.roleName}</p>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
