Feature: Work Order Costs

  Scenario: Given a work order completed with its costs, When the ConstrWorker completes it again with other costs, Then the new costs replace the old ones and its renovation case counts them once.
    Given a work order completed with its costs
    When the ConstrWorker completes it again with other costs
    Then the new costs replace the old ones and its renovation case counts them once
