'use client';
import React from 'react';
// import ApplicationTablePage from './components/applicationTable/page';
import CreateApplication from './components/CreateNewApplication/page';


export default function Applications() {
  



    return (
    <div >
      <h1>Applications Page</h1>
      <p>Welcome to the Applications page!</p>
      <p>Here You can view all of your applications!</p>

      <CreateApplication />

    </div>
  );


}