Feature: Work Order Costs

  Scenario: Given scheduled work orders, When the ConstrWorker completes each with its labour cost and its materials cost, Then Work Order Completed is recorded with both costs written with two decimals, and a cost of 0 is accepted.
    Given scheduled work orders
    When the ConstrWorker completes each with its labour cost and its materials cost
    Then Work Order Completed is recorded with both costs written with two decimals, and a cost of 0 is accepted
