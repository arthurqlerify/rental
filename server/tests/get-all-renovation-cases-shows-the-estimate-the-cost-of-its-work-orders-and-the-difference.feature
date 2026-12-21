Feature: Renovation Case Budget

  Scenario: Given renovation cases with a plan selected and work orders completed with their costs, When the PropertyMgr views the renovation cases, Then each case shows the estimate of its selected plan, the total cost of its completed work orders and the difference.
    Given renovation cases with a plan selected and work orders completed with their costs
    When the PropertyMgr views the renovation cases
    Then each case shows the estimate of its selected plan, the total cost of its completed work orders and the difference
